import { revalidateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { changeFeedbackStatus, removeFeedback } from "../../app/admin/feedback/actions";
import * as subscribers from "../../app/api/admin/subscribers/route";
import * as toolkits from "../../app/api/admin/toolkits/route";
import { listUsers } from "../../app/admin-users-store";
import { listFeedback } from "../../app/feedback-store";
import { getToolkitContent } from "../../app/toolkit-content";
import { logIn, send, server } from "../support/server-setup";

const people = "/api/admin/subscribers", library = "/api/admin/toolkits";
const ada = { firstName: "Ada", email: "ada@example.com" };
const draft = {
  slug: "new-toolkit", title: "New", description: "D", activity: "A", minutes: 5, overview: "O", scenario: "S", script: "P", takeaway: "T",
  icon: "help", category: "Communication", steps: ["One"], tips: [{ title: "Tip", text: "Text" }], example: { before: "B", alternative: "L", reflection: "R" },
};

describe.each([["visitors", () => {}], ["ordinary members", () => { logIn(); }]])("%s", (_, prepare) => {
  beforeEach(prepare);
  it("cannot use any admin address", async () => {
    const id = crypto.randomUUID();
    server.supabase.tables.toolkit_feedback.push({ id, status: "new" });
    const before = structuredClone(server.supabase.tables);
    const answers = await Promise.all([
      subscribers.GET(send(people, undefined, { method: "GET" })), subscribers.POST(send(people, ada)),
      subscribers.PATCH(send(people, { ...ada, originalEmail: ada.email })), subscribers.DELETE(send(people, { originalEmail: ada.email })),
      toolkits.GET(), toolkits.POST(send(library, { tool: draft })), toolkits.PATCH(send(library, { id: "reset", tool: draft })), toolkits.DELETE(send(library, { id: "reset" })),
    ]);
    expect(answers.map(answer => answer.status)).toEqual(Array(8).fill(403));
    expect(await changeFeedbackStatus(id, "reviewed")).toEqual({ ok: false });
    expect(await removeFeedback(id)).toEqual({ ok: false });
    expect(server.supabase.tables).toEqual(before);
  });
});

describe("admins", () => {
  beforeEach(() => { logIn({ email: "boss@example.com", roles: ["admin"] }); });
  const list = async (query = "") => (await subscribers.GET(send(people + query, undefined, { method: "GET" }))).json();

  it("add, change and delete subscribers", async () => {
    expect((await subscribers.POST(send(people, ada))).status).toBe(200);
    expect((await subscribers.POST(send(people, ada))).status).toBe(409);
    expect((await subscribers.PATCH(send(people, { originalEmail: ada.email, firstName: "Ada M", email: "ada2@example.com" }))).status).toBe(200);
    expect(await list()).toMatchObject({ total: 1, subscribers: [{ first_name: "Ada M", email: "ada2@example.com" }] });
    expect((await subscribers.DELETE(send(people, { originalEmail: "ada2@example.com" }))).status).toBe(200);
    expect((await subscribers.DELETE(send(people, { originalEmail: "ada2@example.com" }))).status).toBe(404);
    expect(await list()).toMatchObject({ total: 0 });
  });
  it("search subscribers literally and by date", async () => {
    const now = new Date().toISOString();
    server.supabase.tables.newsletter_subscribers.push(
      { email: "a_b@example.com", first_name: "Under", subscribed_at: now }, { email: "axb@example.com", first_name: "Other", subscribed_at: "2020-01-01T00:00:00Z" });
    expect(await list("?q=a_b")).toMatchObject({ total: 1, subscribers: [{ first_name: "Under" }] });
    expect(await list("?period=7")).toMatchObject({ total: 1 });
  });
  it.each(["?page=0", "?page=x", "?period=5", "?q=" + "a".repeat(101)])("get an error for %s", async query => {
    expect((await subscribers.GET(send(people + query, undefined, { method: "GET" }))).status).toBe(400);
  });
  it("cannot be tricked by another website or bad data", async () => {
    expect((await subscribers.POST(send(people, ada, { origin: "https://evil.example" }))).status).toBe(403);
    expect((await toolkits.POST(send(library, { tool: draft }, { origin: "https://evil.example" }))).status).toBe(403);
    for (const bad of ["[]", "nonsense", {}, { ...ada, email: "x" }]) expect((await subscribers.POST(send(people, bad))).status).toBe(400);
  });
  it("see an error when the database is down or not set up", async () => {
    server.supabase.failing.add("newsletter_subscribers"); server.supabase.failing.add("toolkits");
    expect((await subscribers.GET(send(people, undefined, { method: "GET" }))).status).toBe(502);
    expect((await toolkits.GET()).status).toBe(502);
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    expect((await toolkits.GET()).status).toBe(503);
    expect((await subscribers.GET(send(people, undefined, { method: "GET" }))).status).toBe(503);
  });

  it("create, change and delete a toolkit on the public site", async () => {
    const created = await toolkits.POST(send(library, { tool: draft }));
    const { id } = await created.json();
    expect(created.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalled();
    const find = async () => (await getToolkitContent()).tools.find(tool => tool.id === id);
    expect(await find()).toMatchObject({ slug: "new-toolkit", steps: ["One"], icon: "help" });
    expect((await toolkits.PATCH(send(library, { id, tool: { ...draft, title: "Better" } }))).status).toBe(200);
    expect(await find()).toMatchObject({ title: "Better" });
    expect((await (await toolkits.GET()).json()).toolkits.at(-1)).toMatchObject({ title: "Better", example: draft.example });
    expect((await toolkits.DELETE(send(library, { id }))).status).toBe(200);
    expect(await find()).toBeUndefined();
    expect((await toolkits.DELETE(send(library, { id }))).status).toBe(404);
  });
  it("cannot reuse a toolkit address", async () => {
    expect((await toolkits.POST(send(library, { tool: { ...draft, slug: "pause-and-reset" } }))).status).toBe(409);
  });
  it.each([{ slug: "Bad Slug" }, { icon: "skull" }, { category: "Other" }, { minutes: 0 }, { minutes: 1.5 }, { steps: [] }, { tips: [] }, { example: null }, { title: " " }, { title: "a".repeat(201) }])("cannot save a toolkit with %j", async change => {
    expect((await toolkits.POST(send(library, { tool: { ...draft, ...change } }))).status).toBe(400);
  });

  it("review and delete feedback", async () => {
    const id = crypto.randomUUID();
    server.supabase.tables.toolkit_feedback.push({ id, status: "new", kind: "idea", created_at: "2026-12-01" });
    expect(await changeFeedbackStatus(id, "reviewed")).toEqual({ ok: true });
    expect(await listFeedback(1, { status: "reviewed", kind: "idea" })).toMatchObject({ total: 1 });
    expect(await changeFeedbackStatus(id, "burned")).toEqual({ ok: false });
    expect(await removeFeedback("not-an-id")).toEqual({ ok: false });
    expect(await removeFeedback(id)).toEqual({ ok: true });
    expect(await listFeedback(1, {})).toEqual({ entries: [], total: 0 });
    server.supabase.failing.add("toolkit_feedback");
    expect(await removeFeedback(id)).toEqual({ ok: false });
  });
  it("see who is subscribed in the user list", async () => {
    server.supabase.addUser({ email: "ada@example.com" });
    server.supabase.tables.newsletter_subscribers.push({ email: "ada@example.com" });
    const { users, total } = await listUsers(1, "");
    expect(total).toBe(2);
    expect(Object.fromEntries(users.map(user => [user.email, user.subscribed]))).toEqual({ "ada@example.com": true, "boss@example.com": false });
    expect(await listUsers(1, "nobody")).toEqual({ users: [], total: 0 });
  });
});
