// Runs the real migrations in a throwaway Postgres inside this process, then
// checks who can read and change what. It never contacts Supabase.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

const ada = "00000000-0000-4000-8000-000000000001", eve = "00000000-0000-4000-8000-000000000002";
const folder = "supabase/migrations/";
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  // The parts of Supabase the migrations rely on.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`);
  for (const file of readdirSync(folder).sort()) await db.exec(readFileSync(folder + file, "utf8"));
});
afterAll(() => db.close());
beforeEach(async () => {
  await db.exec("reset role; delete from auth.users; delete from newsletter_subscribers; delete from newsletter_confirmations; delete from rate_limits;");
  await db.query("insert into auth.users values ($1, 'ada@example.com', '{\"full_name\":\"Ada\",\"roles\":[\"admin\"]}'), ($2, 'eve@example.com', '{}')", [ada, eve]);
});

async function as<T = Record<string, unknown>>(role: string, sql: string, values: unknown[] = [], user = "") {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
  await db.exec("set role " + role);
  try { return (await db.query<T>(sql, values)).rows; } finally { await db.exec("reset role"); }
}
const me = (user: string, sql: string, values?: unknown[]) => as("authenticated", sql, values, user);
const denied = /permission denied|row-level security/;
const addCheckIn = "insert into check_ins (headspace, situation_id, recommended_id, minutes) values ('low', 'stress', 'reset', 5) returning id";

describe("profiles", () => {
  it("are created at sign-up, always as an ordinary member", async () => {
    expect(await me(ada, "select display_name, roles, save_progress from profiles")).toEqual([{ display_name: "Ada", roles: ["member"], save_progress: false }]);
    expect(await me(eve, "select display_name from profiles")).toEqual([{ display_name: "eve" }]);
  });
  it("cannot be promoted to admin by their owner", async () => {
    await expect(me(ada, "update profiles set roles = '{admin}'")).rejects.toThrow(denied);
    await expect(me(ada, "update profiles set email = 'x'")).rejects.toThrow(denied);
  });
  it("can only be changed by their owner", async () => {
    expect(await me(eve, "update profiles set display_name = 'Hacked' where id = $1 returning id", [ada])).toEqual([]);
    expect(await me(ada, "update profiles set display_name = 'Ada L' where id = $1 returning display_name", [ada])).toEqual([{ display_name: "Ada L" }]);
  });
});

describe("private progress", () => {
  it("is refused while saving is off", async () => {
    await expect(me(ada, addCheckIn)).rejects.toThrow(denied);
    await me(ada, "update profiles set save_progress = true where id = $1", [ada]);
    expect(await me(ada, addCheckIn)).toHaveLength(1);
  });
  it("is visible to its owner only, not even to the server key", async () => {
    await me(ada, "update profiles set save_progress = true where id = $1", [ada]);
    await me(ada, addCheckIn);
    expect(await me(ada, "select id from check_ins")).toHaveLength(1);
    expect(await me(eve, "select id from check_ins")).toEqual([]);
    expect(await me(eve, "delete from check_ins returning id")).toEqual([]);
    await expect(as("service_role", "select * from check_ins")).rejects.toThrow(denied);
    await expect(as("anon", "select * from practice_entries")).rejects.toThrow(denied);
  });
  it("cannot be written in someone else's name", async () => {
    await expect(me(eve, "insert into check_ins (user_id, headspace, minutes) values ($1, 'low', 5)", [ada])).rejects.toThrow(denied);
  });
  it("disappears with the account", async () => {
    await me(ada, "insert into saved_items (toolkit_id, kind) values ('reset', 'toolkit')");
    expect(await me(eve, "select * from saved_items")).toEqual([]);
    await db.query("delete from auth.users where id = $1", [ada]);
    expect((await db.query("select * from saved_items")).rows).toEqual([]);
  });
});

describe("tables only the server may use", () => {
  it.each(["newsletter_subscribers", "newsletter_confirmations", "rate_limits", "toolkit_feedback", "helper_usage", "toolkits"])("%s is closed to visitors and members", async table => {
    await expect(as("anon", `select * from ${table}`)).rejects.toThrow(denied);
    await expect(me(ada, `select * from ${table}`)).rejects.toThrow(denied);
  });
  it.each(["use_rate_limit('k', 1, 60)", "confirm_newsletter('x')", "request_newsletter_confirmation('a', 'b', 'c')", "manage_toolkit('delete', 'reset', null)"])("%s cannot be called by members", async call => {
    await expect(me(ada, "select " + call)).rejects.toThrow(denied);
  });
});

describe("limits", () => {
  const use = async (key = "visitor", seconds = 60) => (await as<{ ok: boolean }>("service_role", "select use_rate_limit($1, 2, $2) as ok", [key, seconds]))[0].ok;
  it("count each visitor separately and start again after the time is up", async () => {
    expect([await use(), await use(), await use(), await use("other")]).toEqual([true, true, false, true]);
    await db.exec("update rate_limits set expires_at = now() - interval '1 second'");
    expect(await use()).toBe(true);
  });
  it("allow 20 AI messages a day", async () => {
    const ask = async (user: string) => (await me(user, "select use_helper_message() as ok"))[0].ok;
    for (let i = 0; i < 20; i++) expect(await ask(ada)).toBe(true);
    expect([await ask(ada), await ask(eve)]).toEqual([false, true]);
    await db.exec("update helper_usage set used_on = used_on - 1");
    expect(await ask(ada)).toBe(true);
  });
});

describe("newsletter confirmation", () => {
  const hash = "a".repeat(64);
  const request = () => as("service_role", "select request_newsletter_confirmation('ada@example.com', 'Ada', $1) as ok", [hash]);
  const confirm = async () => (await as("service_role", "select confirm_newsletter($1) as ok", [hash]))[0].ok;
  it("works once, then asks for no more emails", async () => {
    expect(await request()).toEqual([{ ok: true }]);
    expect([await confirm(), await confirm()]).toEqual([true, false]);
    expect(await request()).toEqual([{ ok: false }]);
  });
  it("refuses links older than a day", async () => {
    await request();
    await db.exec("update newsletter_confirmations set expires_at = now()- interval '1 second'");
    expect(await confirm()).toBe(false);
  });
});

describe("toolkit management", () => {
  const tool = { slug: "new", title: "New", description: "D", activity: "A", minutes: 5, overview: "O", scenario: "S", script: "P", takeaway: "T", icon: "help", category: "Communication", steps: ["One", "Two"], tips: [{ title: "Tip", text: "Text" }], example: { before: "B", alternative: "L", reflection: "R" } };
  const manage = async (action: string, id: string | null, value: object | null) => (await as<{ id: string }>("service_role", "select manage_toolkit($1, $2, $3) as id", [action, id, value]))[0].id;
  it("saves content in order, and removes all of it", async () => {
    const id = await manage("create", null, tool);
    await manage("update", id, { ...tool, steps: ["Two", "One"] });
    expect((await db.query("select text from toolkit_steps where toolkit_id = $1 order by position", [id])).rows).toEqual([{ text: "Two" }, { text: "One" }]);
    await manage("delete", id, null);
    expect((await db.query("select 1 from toolkit_steps where toolkit_id = $1", [id])).rows).toEqual([]);
  });
  it("gives the error codes the app expects", async () => {
    await expect(manage("delete", "missing", null)).rejects.toMatchObject({ code: "P0002" });
    await expect(manage("create", null, { ...tool, slug: "pause-and-reset" })).rejects.toMatchObject({ code: "23505" });
    await expect(manage("create", null, { ...tool, steps: [] })).rejects.toMatchObject({ code: "22023" });
  });
});
