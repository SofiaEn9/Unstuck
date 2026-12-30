import { describe, expect, it } from "vitest";
import { POST as sendFeedback } from "../../app/api/feedback/route";
import { POST as subscribe } from "../../app/api/newsletter/route";
import { confirmSubscription } from "../../app/newsletter/confirm/actions";
import { send, server } from "../support/server-setup";

const person = { firstName: " Ada ", email: " ADA@Example.com " };
const signUp = (body: unknown, options?: Parameters<typeof send>[2]) => subscribe(send("/api/newsletter", body, options));
const confirm = (token: string) => { const data = new FormData(); data.set("token", token); return confirmSubscription("idle", data); };
const emailedToken = () => /token=([\w-]+)/.exec(String(server.sent[0].body.text))![1];

describe("newsletter sign-up", () => {
  it("subscribes someone only after they open the emailed link", async () => {
    expect((await signUp(person)).status).toBe(200);
    expect(server.sent[0].body).toMatchObject({ to: ["ada@example.com"] });
    expect(server.supabase.tables.newsletter_subscribers).toEqual([]);

    expect(await confirm(emailedToken())).toBe("confirmed");
    expect(server.supabase.tables.newsletter_subscribers).toMatchObject([{ email: "ada@example.com", first_name: "Ada" }]);
    // The link works once.
    expect(await confirm(emailedToken())).toBe("invalid");
  });
  it("never sends the link's secret to the database", async () => {
    await signUp(person);
    expect(JSON.stringify(server.supabase.requests)).not.toContain(emailedToken());
  });
  it("answers the same way when already subscribed, without another email", async () => {
    server.supabase.tables.newsletter_subscribers.push({ email: "ada@example.com" });
    const response = await signUp(person);
    expect([response.status, await response.json()]).toEqual([200, { ok: true }]);
    expect(server.sent).toEqual([]);
  });
  it.each([null, {}, { ...person, email: "nope" }, { ...person, firstName: " " }, { ...person, firstName: "Win at evil.com" }, { ...person, firstName: "<b>Ada" }, "not json"])("refuses %j", async body => {
    expect((await signUp(body)).status).toBe(400);
    expect(server.sent).toEqual([]);
  });
  it("refuses requests from other websites", async () => {
    expect((await signUp(person, { origin: "https://evil.example" })).status).toBe(403);
    expect((await signUp(person, { origin: null })).status).toBe(403);
    expect((await signUp(person, { origin: "nonsense" })).status).toBe(403);
  });
  it("limits how often one address can be emailed", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) statuses.push((await signUp(person, { headers: { "x-real-ip": "10.0.0." + i } })).status);
    expect(statuses).toEqual([200, 200, 200, 429]);
  });
  it("explains when the email could not be sent", async () => {
    server.resend = () => new Response("", { status: 500 });
    expect((await signUp(person)).status).toBe(500);
  });
  it("handles bad links and database problems", async () => {
    expect(await confirm("short")).toBe("invalid");
    expect(await confirmSubscription("idle", new FormData())).toBe("invalid");
    server.supabase.failing.add("confirm_newsletter");
    expect(await confirm("a".repeat(43))).toBe("error");
  });
});

describe("toolkit feedback", () => {
  const feedback = { toolkitId: "reset", kind: "idea", message: " More like this ", email: "" };
  const post = (change: object = {}, options?: Parameters<typeof send>[2]) => sendFeedback(send("/api/feedback", { ...feedback, ...change }, options));

  it("saves a message with the toolkit's title", async () => {
    expect((await post()).status).toBe(200);
    expect(server.supabase.tables.toolkit_feedback).toMatchObject([{ toolkit_id: "reset", message: "More like this", email: null, status: "new" }]);
  });
  it("quietly drops messages from bots", async () => {
    expect((await post({ website: "spam" })).status).toBe(200);
    expect(server.supabase.tables.toolkit_feedback).toEqual([]);
  });
  it.each([{ kind: "rant" }, { message: " " }, { message: "a".repeat(2001) }, { email: "nope" }, { toolkitId: "gone" }])("refuses %j", async change => {
    expect((await post(change)).status).toBe(400);
  });
  it("refuses unreadable data and other websites", async () => {
    expect((await sendFeedback(send("/api/feedback", "[]"))).status).toBe(400);
    expect((await post({}, { origin: "https://evil.example" })).status).toBe(403);
  });
  it("stops after ten messages in an hour", async () => {
    for (let i = 0; i < 10; i++) expect((await post()).status).toBe(200);
    expect((await post()).status).toBe(429);
  });
  it("reports a database problem", async () => {
    server.supabase.failing.add("toolkit_feedback");
    expect((await post()).status).toBe(500);
  });
});
