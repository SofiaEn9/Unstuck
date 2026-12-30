import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { signInWithGoogle, signOut } from "../../app/auth/actions";
import { GET as callback } from "../../app/auth/callback/route";
import { addSavedItems, removeSavedItem } from "../../app/kit-actions";
import { deleteAllProgress, deleteEntry, ratePractice, saveCheckIn, savePractice, setProgressSaving } from "../../app/progress/actions";
import { loadProgress } from "../../app/progress/progress-store";
import { unsubscribeFromProfile } from "../../app/settings/newsletter-actions";
import { updateDisplayName } from "../../app/settings/profile-actions";
import { createClient, getLogin } from "../../lib/supabase/server";
import { proxy } from "../../proxy";
import { logIn, RedirectError, server, site } from "../support/server-setup";

const checkIn = { headspace: "low", situationId: "stress", recommendedId: "reset", minutes: 5, date: "2026-12-30" } as const;
const practice = { toolkitId: "reset", kind: "exercise", date: "2026-12-30" } as const;
const item = { toolkitId: "reset", kind: "toolkit" } as const;

describe("logging in", () => {
  it("sends people to Google and back to this site", async () => {
    server.headers = new Headers({ origin: site });
    const url = new URL(await signInWithGoogle());
    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("redirect_to")).toBe(site + "/auth/callback");
  });
  const finish = async (query: string) => (await callback(new Request(site + "/auth/callback" + query))).headers.get("location");
  it("finishes a login and opens the page they wanted", async () => {
    server.supabase.addUser({ email: "ada@example.com" });
    server.cookies.set("sb-127-auth-token-code-verifier", "base64-" + Buffer.from(JSON.stringify("verifier")).toString("base64url"));
    expect(await finish("?code=good-code&next=/progress")).toBe(site + "/progress");
    expect(await getLogin()).toMatchObject({ email: "ada@example.com" });
  });
  it("never sends people to another website", async () => {
    server.supabase.addUser({ email: "ada@example.com" });
    for (const next of ["//evil.example", "https://evil.example"]) {
      server.cookies.set("sb-127-auth-token-code-verifier", "base64-" + Buffer.from(JSON.stringify("verifier")).toString("base64url"));
      expect(new URL((await finish("?code=good-code&next=" + next))!).origin).toBe(site);
    }
  });
  it("reports failed logins", async () => {
    expect(await finish("?error=access_denied")).toBe(site + "/?authError=callback");
    expect(await finish("?code=bad")).toBe(site + "/?authError=callback");
  });
  it("logs out", async () => {
    logIn();
    await expect(signOut()).rejects.toEqual(new RedirectError("/"));
    expect(await getLogin()).toBeNull();
  });
});

describe("security headers", () => {
  it("adds a fresh content policy to every page", async () => {
    const policies = await Promise.all([1, 2].map(async () => (await proxy(new NextRequest(site + "/"))).headers.get("Content-Security-Policy")));
    expect(policies[0]).toContain("frame-ancestors 'none'");
    expect(policies[0]).not.toContain("unsafe-eval");
    expect(policies[0]).not.toBe(policies[1]);
  });
});

describe("progress", () => {
  it("is not saved until the person turns saving on", async () => {
    logIn();
    expect(await saveCheckIn(checkIn)).toEqual({ ok: false, reason: "off" });
    expect(await setProgressSaving(true)).toMatchObject({ ok: true });
    expect(await saveCheckIn(checkIn)).toMatchObject({ ok: true });
  });
  it("can be saved, rated, read and deleted", async () => {
    const user = logIn({ saveProgress: true });
    const saved = await savePractice(practice);
    if (!saved.ok) throw new Error("Not saved");
    expect(await ratePractice(saved.id, "yes")).toMatchObject({ ok: true });
    await saveCheckIn(checkIn);
    const load = async () => loadProgress(await createClient(), user.id);
    expect(await load()).toMatchObject({ checkIns: [{ headspace: "low" }], practice: [{ helped: "yes" }] });
    expect(await deleteEntry("practice", saved.id)).toMatchObject({ ok: true });
    expect((await load()).practice).toEqual([]);
    expect(await deleteAllProgress()).toEqual({ ok: true });
    expect((await load()).checkIns).toEqual([]);
  });
  it("reads more than one page of history", async () => {
    const user = logIn({ saveProgress: true });
    server.supabase.tables.check_ins.push(...Array.from({ length: 1001 }, (_, i) => ({ id: String(i), user_id: user.id, created_at: String(i).padStart(4, "0") })));
    expect((await loadProgress(await createClient(), user.id)).checkIns).toHaveLength(1001);
  });
  it("cannot be changed by someone else or without a login", async () => {
    logIn({ saveProgress: true });
    const saved = await saveCheckIn(checkIn);
    const id = saved.ok ? saved.id : "";
    logIn({ email: "eve@example.com" });
    expect(await deleteEntry("check-in", id)).toEqual({ ok: false, reason: "error" });
    server.cookies.clear();
    expect(await deleteEntry("check-in", id)).toEqual({ ok: false, reason: "signed-out" });
    expect(await deleteAllProgress()).toEqual({ ok: false });
    expect(server.supabase.tables.check_ins).toHaveLength(1);
  });
  it("reports database problems", async () => {
    const user = logIn({ saveProgress: true });
    server.supabase.failing.add("check_ins");
    expect(await saveCheckIn(checkIn)).toEqual({ ok: false, reason: "error" });
    expect(await deleteAllProgress()).toEqual({ ok: false });
    await expect(loadProgress(await createClient(), user.id)).rejects.toThrow();
  });
});

describe("saved items", () => {
  it("are kept once each and can be removed", async () => {
    logIn();
    expect(await addSavedItems([item, item])).toEqual({ ok: true });
    expect(server.supabase.tables.saved_items).toHaveLength(1);
    expect(await removeSavedItem(item)).toEqual({ ok: true });
    expect(server.supabase.tables.saved_items).toEqual([]);
  });
  it("need a login", async () => {
    expect(await addSavedItems([item])).toEqual({ ok: false });
    expect(await removeSavedItem(item)).toEqual({ ok: false });
  });
});

describe("settings", () => {
  it("change the person's own name", async () => {
    logIn();
    expect(await updateDisplayName("  Ada L ")).toMatchObject({ ok: true });
    expect(server.supabase.tables.profiles[0].display_name).toBe("Ada L");
    expect(await updateDisplayName(" ")).toMatchObject({ ok: false });
    expect(await updateDisplayName("a".repeat(101))).toMatchObject({ ok: false });
    server.supabase.failing.add("profiles");
    expect(await updateDisplayName("Ada")).toMatchObject({ ok: false });
    server.cookies.clear();
    expect(await updateDisplayName("Ada")).toMatchObject({ ok: false, message: "Please log in to update your name." });
  });
  it("unsubscribe only the logged-in address", async () => {
    server.supabase.tables.newsletter_subscribers.push({ email: "ada@example.com" }, { email: "eve@example.com" });
    expect(await unsubscribeFromProfile()).toMatchObject({ ok: false });
    logIn();
    expect(await unsubscribeFromProfile()).toMatchObject({ ok: true });
    expect(server.supabase.tables.newsletter_subscribers).toEqual([{ email: "eve@example.com" }]);
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    expect(await unsubscribeFromProfile()).toMatchObject({ ok: false });
  });
});
