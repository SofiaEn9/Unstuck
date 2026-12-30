import { renderToReadableStream } from "react-dom/server";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FeedbackAdmin from "../../app/admin/feedback/page";
import NewsletterAdmin from "../../app/admin/newsletter/page";
import ToolkitAdmin from "../../app/admin/toolkits/page";
import UserAdmin from "../../app/admin/users/page";
import CheckIn from "../../app/check-in/page";
import Cookies from "../../app/cookies/page";
import DailyRhythm from "../../app/daily-rhythm/page";
import Focus from "../../app/focus/page";
import Guide, { generateMetadata as guideMetadata } from "../../app/guides/[slug]/page";
import { guides } from "../../app/guides/guides-content";
import Guides from "../../app/guides/page";
import RootLayout from "../../app/layout";
import ConfirmNewsletter from "../../app/newsletter/confirm/page";
import NotFound from "../../app/not-found";
import Home from "../../app/page";
import Privacy from "../../app/privacy-policy/page";
import Progress from "../../app/progress/page";
import QuickReset from "../../app/quick-reset/page";
import robots from "../../app/robots";
import Settings from "../../app/settings/page";
import sitemap from "../../app/sitemap";
import Terms from "../../app/terms/page";
import ThankYou from "../../app/thank-you/page";
import { tools } from "../../app/toolkit-data";
import Toolkit, { generateMetadata as toolkitMetadata } from "../../app/toolkit/[slug]/page";
import Tools from "../../app/tools/page";
import { logIn, NotFoundError, server } from "../support/server-setup";

// Turns a page into the HTML a visitor receives, then into plain text.
async function html(node: ReactNode) {
  let problem: unknown;
  const stream = await renderToReadableStream(node, { onError: error => { problem ??= error; } });
  await stream.allReady;
  if (problem) throw problem;
  return new Response(stream).text();
}
const text = (markup: string) => markup.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, " ").replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replace(/\s+/g, " ");
// Inside the real layout, as on the site.
const page = async (content: ReactNode | Promise<ReactNode>) => text(await html(await RootLayout({ children: await content })));
const slug = (value: string) => ({ params: Promise.resolve({ slug: value }) });
const search = (params: Record<string, string> = {}) => ({ searchParams: Promise.resolve(params) });

describe("public pages", () => {
  it.each<[string, () => ReactNode | Promise<ReactNode>, string]>([
    ["home", Home, "Find your next step."], ["tools", Tools, "Explore workday tools."], ["guides", Guides, "Guides for your workday."],
    ["check-in", CheckIn, "How are you feeling right now?"], ["focus", Focus, "Focus Countdown"], ["quick reset", QuickReset, "Take a breather"],
    ["daily rhythm", DailyRhythm, "Choose what matters"], ["privacy", Privacy, "Privacy"], ["terms", Terms, "Terms"], ["cookies", Cookies, "Cookie"],
    ["thank you", ThankYou, "Thank you for your support."], ["not found", NotFound, "Page not found"], ["settings", Settings, "Log in to see your email"],
    ["progress", Progress, "Log in to see your progress"], ["newsletter link", () => ConfirmNewsletter(search({ token: "abc" })), "Confirm your subscription."],
  ])("%s shows its content", async (_, load, words) => expect(await page(load())).toContain(words));

  it("shows every toolkit in full", async () => {
    for (const tool of tools) {
      const shown = await page(Toolkit(slug(tool.slug)));
      for (const part of [tool.title, tool.activity, tool.steps[0], tool.tips[0].title]) expect(shown).toContain(part);
      expect((await toolkitMetadata(slug(tool.slug))).description!.length).toBeLessThanOrEqual(160);
    }
  });
  it("shows every guide", async () => {
    for (const guide of guides) {
      expect(await page(Guide(slug(guide.slug)))).toContain(guide.answer);
      expect((await guideMetadata(slug(guide.slug))).title).toBe(guide.searchTitle + " | Unstuck");
    }
  });
  it("answers unknown addresses with not found", async () => {
    await expect(Toolkit(slug("missing"))).rejects.toThrow(NotFoundError);
    await expect(Guide(slug("missing"))).rejects.toThrow(NotFoundError);
    expect((await toolkitMetadata(slug("missing"))).title).toContain("not found");
    expect((await guideMetadata(slug("missing"))).title).toContain("not found");
  });
  it("lists every toolkit and guide for search engines", async () => {
    const urls = (await sitemap()).map(entry => entry.url);
    for (const path of [...tools.map(tool => "/toolkit/" + tool.slug), ...guides.map(guide => "/guides/" + guide.slug)]) expect(urls.some(url => url.endsWith(path)), path).toBe(true);
    expect(urls.some(url => /admin|progress|settings/.test(url))).toBe(false);
    expect(robots().rules).toMatchObject({ disallow: ["/api/", "/auth/"] });
  });
  it("adds statistics and search details only on the live site", async () => {
    expect(await html(await RootLayout({ children: await Home() }))).not.toContain("ld+json");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.unstuck.test");
    vi.resetModules();
    const { JsonLd } = await import("../../app/json-ld");
    const { Analytics } = await import("../../app/analytics");
    expect(await html(<JsonLd data={{ name: "</script>" }}/>)).toContain("\\u003c/script>");
    expect((await Analytics())!.props["data-domains"]).toBe("unstuck.test,www.unstuck.test");
  });
});

describe("logged-in pages", () => {
  it("greet the person and show their progress", async () => {
    const user = logIn({ saveProgress: true });
    server.supabase.tables.practice_entries.push({ id: "1", user_id: user.id, toolkit_id: "reset", kind: "exercise", helped: "yes", occurred_on: "2026-12-30", created_at: "1" });
    const shown = await page(Progress());
    expect(shown).toContain("ada@example.com");
    expect(shown).toContain("Skills I’m building");
    expect(shown).not.toContain("Log in to see your progress");
  });
  it("invite new people to start, and explain problems", async () => {
    logIn();
    expect(await page(Progress())).toContain("Your progress starts with one check-in");
    server.supabase.failing.add("check_ins");
    expect(await page(Progress())).toContain("We couldn’t load your progress");
  });
});

describe("admin pages", () => {
  const load = [["users", () => UserAdmin(search())], ["feedback", () => FeedbackAdmin(search())]] as const;
  it.each(load)("%s hides everything from ordinary members", async (_, open) => {
    logIn();
    server.supabase.addUser({ email: "secret@example.com" });
    server.supabase.tables.toolkit_feedback.push({ id: "1", message: "secret message" });
    const shown = await page(open());
    expect(shown).toContain("Log in with an admin account");
    expect(shown).not.toContain("secret");
  });

  describe("for admins", () => {
    beforeEach(() => { logIn({ email: "boss@example.com", roles: ["admin"] }); });
    it("show the newsletter and toolkit managers", async () => {
      expect(await page(NewsletterAdmin())).toContain("Newsletter subscribers");
      expect(await page(ToolkitAdmin())).toContain("Manage the tools");
    });
    it("list and search users, in pages", async () => {
      for (let i = 0; i < 60; i++) server.supabase.addUser({ email: `user${i}@example.com` });
      expect(await page(UserAdmin(search()))).toMatch(/61 users.*Page 1 of 2.*Next/);
      expect(await page(UserAdmin(search({ page: "2" })))).toContain("Previous");
      expect(await page(UserAdmin(search({ q: "user59", page: "nonsense" })))).toMatch(/1 user .*user59@example\.com/);
      expect(await page(UserAdmin(search({ q: "nobody" })))).toContain("No users match this search.");
    });
    it("list and filter feedback", async () => {
      server.supabase.tables.toolkit_feedback.push(
        { id: "1", toolkit_id: "reset", toolkit_title: "Reset", kind: "idea", message: "More please", email: "ada@example.com", status: "new", created_at: "2026-12-01T00:00:00Z" },
        { id: "2", toolkit_id: "gone", toolkit_title: "Old toolkit", kind: "problem", message: "Broken", email: null, status: "reviewed", created_at: "2026-12-02T00:00:00Z" });
      expect(await page(FeedbackAdmin(search()))).toMatch(/2 messages.*Old toolkit.*More please/);
      const filtered = await page(FeedbackAdmin(search({ kind: "idea", status: "new" })));
      expect(filtered).toContain("More please");
      expect(filtered).not.toContain("Broken");
      expect(await page(FeedbackAdmin(search({ kind: "liked" })))).toContain("No feedback matches these filters.");
    });
    it("explain database problems", async () => {
      server.supabase.failing.add("newsletter_subscribers"); server.supabase.failing.add("toolkit_feedback");
      expect(await page(UserAdmin(search()))).toContain("Couldn’t load users.");
      expect(await page(FeedbackAdmin(search()))).toContain("Couldn’t load feedback.");
    });
  });
});

describe("toolkit content", () => {
  it("refuses to show a half-finished toolkit", async () => {
    server.supabase.tables.toolkit_steps.length = 0;
    await expect(Tools()).rejects.toThrow("Incomplete toolkit content");
  });
  it("uses the built-in copy only during local development", async () => {
    vi.stubGlobal("fetch", async () => { throw new TypeError("offline"); });
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(Tools()).rejects.toThrow("Could not connect");
    vi.stubEnv("NODE_ENV", "development");
    expect(await page(Tools())).toContain("Explore workday tools.");
  });
});
