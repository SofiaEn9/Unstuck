import { describe, expect, it, vi } from "vitest";
import { POST as askCheckIn } from "../../app/api/helper/check-in/route";
import { POST as askToDo } from "../../app/api/helper/to-do/route";
import { logIn, send, server } from "../support/server-setup";

const answers = { headspace: "low", situationId: "stress", minutes: 5, note: "My deadline moved again" };
const checkIn = (change: object = {}, options?: Parameters<typeof send>[2]) => askCheckIn(send("/api/helper/check-in", { ...answers, ...change }, options));
const reply = (data: object, status = "completed") => () =>
  Response.json({ status, steps: [{ type: "thinking" }, { type: "model_output", content: [{ type: "text", text: JSON.stringify(data) }] }] });
const suggestion = { kind: "suggestion", reply: "That sounds tiring.", toolkit_id: "reset", first_step: "Sit down.", phrase: "One thing at a time." };

describe("AI helper", () => {
  it("suggests a toolkit from the library", async () => {
    logIn(); server.gemini = reply(suggestion);
    const response = await checkIn();
    expect(await response.json()).toMatchObject({ kind: "suggestion", toolkitId: "reset" });
    expect(server.sent[0].body).toMatchObject({ store: false });
  });
  it("untangles a list", async () => {
    logIn(); server.gemini = reply({ kind: "plan", reply: "Due today.", priority: "Send contract", first_step: "Open it", later: ["Travel"] });
    expect(await (await askToDo(send("/api/helper/to-do", { list: "contract, travel" }))).json()).toMatchObject({ kind: "plan", priority: "Send contract", later: ["Travel"] });
  });
  it("answers danger itself, without sending the message to Google or counting it", async () => {
    logIn();
    expect(await (await checkIn({ note: "I want to die" })).json()).toMatchObject({ kind: "support" });
    expect(server.sent).toEqual([]);
    expect(server.supabase.requests.some(request => request.path.includes("use_helper_message"))).toBe(false);
  });
  it("is refused to other websites, blocked countries, visitors, and when turned off", async () => {
    expect((await checkIn()).status).toBe(403);
    logIn();
    expect((await checkIn({}, { origin: "https://evil.example" })).status).toBe(403);
    server.headers = new Headers({ "x-vercel-ip-country": "DE" });
    expect((await checkIn()).status).toBe(403);
    server.headers = new Headers({ "x-vercel-ip-country": "MX" });
    vi.stubEnv("GEMINI_API_KEY", "");
    expect((await checkIn()).status).toBe(403);
    expect(server.sent).toEqual([]);
  });
  it("refuses unreadable messages", async () => {
    logIn();
    expect((await checkIn({ minutes: 7 })).status).toBe(400);
    expect((await askToDo(send("/api/helper/to-do", "nonsense"))).status).toBe(400);
  });
  it("stops after 20 messages a day", async () => {
    logIn(); server.gemini = reply(suggestion);
    for (let i = 0; i < 20; i++) expect((await checkIn()).status).toBe(200);
    const response = await checkIn();
    expect([response.status, (await response.json()).tomorrow]).toEqual([429, true]);
    expect(server.sent).toHaveLength(20);
  });
  it.each([["quota_exceeded", "tomorrow"], ["rate_limit_exceeded", "in a minute"], ["something_new", "later"]])("explains %s", async (code, words) => {
    logIn(); server.gemini = () => Response.json({ error: { code } }, { status: 429 });
    const response = await checkIn();
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain(words);
  });
  it("hides other failures behind a short message", async () => {
    logIn();
    for (const broken of [() => new Response("", { status: 500 }), reply(suggestion, "incomplete"), reply({ ...suggestion, toolkit_id: "invented" })]) {
      server.gemini = broken;
      expect((await checkIn()).status).toBe(502);
    }
    server.supabase.failing.add("use_helper_message");
    expect((await checkIn()).status).toBe(502);
  });
});
