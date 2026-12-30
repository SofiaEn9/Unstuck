import { describe, expect, it, vi } from "vitest";
import { getCoffeeLink } from "../../app/coffee-link";
import { isFeedbackKind, isFeedbackStatus } from "../../app/feedback-model";
import { guides, findGuide } from "../../app/guides/guides-content";
import { mentionsDanger, parseCheckIn, parseToDoList, readCheckInReply, readToDoReply, supportReply } from "../../app/helper/helper-model";
import { countryAllowsHelper } from "../../app/helper/helper-region";
import { practiceExamples } from "../../app/practice-examples";
import { localDate } from "../../app/progress/progress-model";
import { monthDays, monthSummary, shiftMonth, toolkitProgress, type PracticeRecord } from "../../app/progress/progress-summary";
import { recommendTool, relatedTools } from "../../app/recommendation";
import { tools } from "../../app/toolkit-data";
import { isToolkitIcon, toolIcon } from "../../app/toolkit-model";
import { searchToolkits } from "../../app/toolkit-search";

const at = (id: string) => tools.findIndex(tool => tool.id === id);

describe("toolkit content", () => {
  it("has unique ids and addresses, and an example for each toolkit", () => {
    expect(new Set(tools.map(tool => tool.id)).size).toBe(tools.length);
    expect(new Set(tools.map(tool => tool.slug)).size).toBe(tools.length);
    for (const tool of tools) expect(practiceExamples[tool.slug], tool.slug).toBeDefined();
  });
  it("only links guides to toolkits that exist", () => {
    for (const guide of guides) for (const id of guide.toolkitIds) expect(at(id), `${guide.slug}: ${id}`).toBeGreaterThanOrEqual(0);
  });
  it("finds a guide by its address", () => {
    expect(findGuide(guides[0].slug)).toBe(guides[0]);
    expect(findGuide("missing")).toBeUndefined();
  });
  it("falls back to a general icon", () => {
    expect(toolIcon({ id: "reset" })).toBe("reset");
    expect(toolIcon({ id: "brand-new" })).toBe("compass");
    expect(toolIcon({ id: "reset", icon: "help" })).toBe("help");
    expect(isToolkitIcon(4)).toBe(false);
  });
});

describe("toolkit search", () => {
  it("returns everything for an empty search", () => expect(searchToolkits(tools, "  ")).toBe(tools));
  it("ignores capitals and accents", () => {
    const ids = searchToolkits(tools, "receiving feedback").map(tool => tool.id);
    expect(ids).toContain("feedback");
    expect(searchToolkits(tools, "RÉCEIVING Feedback").map(tool => tool.id)).toEqual(ids);
  });
  it("needs every word to match", () => expect(searchToolkits(tools, "feedback xyzzy")).toEqual([]));
});

describe("recommendations", () => {
  it("lets a feeling change the match when it fits the time", () => {
    expect(recommendTool(tools, at("stress"), 3, 10).result.id).toBe("reset");
  });
  it.each([2, 5, 10])("never swaps a toolkit that fits %i minutes for one that does not", minutes => {
    for (let feeling = 0; feeling < 5; feeling++) for (let i = 0; i < tools.length; i++) {
      const { result, selected } = recommendTool(tools, i, feeling, minutes);
      expect(result.minutes <= minutes || selected.minutes > minutes).toBe(true);
    }
  });
  it("still recommends something for unknown answers", () => {
    expect(recommendTool(tools, 999, 999, 5).selected.id).toBe("reset");
  });
  it("suggests the closest related toolkits first, never the same one", () => {
    const related = relatedTools(tools, tools[at("feedback")]);
    expect(related.map(tool => tool.id)).toEqual(["conversation", "confidence", "self-doubt"]);
    const unknown = { ...tools[0], id: "new", category: undefined };
    expect(relatedTools(tools, unknown, 2)).toHaveLength(2);
  });
});

describe("progress", () => {
  const entry = (change: Partial<PracticeRecord>): PracticeRecord =>
    ({ id: "1", toolkit_id: "reset", kind: "exercise", helped: null, occurred_on: "2026-12-01", created_at: "", ...change });

  it("uses the person's own calendar day", () => {
    // 04:30 UTC on the 31st is still the evening of the 30th in Mexico City.
    expect(localDate(new Date("2026-12-31T04:30:00Z"))).toBe("2026-12-30");
  });
  it("moves between months across a year", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
  it("lays out a month, including leap years", () => {
    expect(monthDays("2028-02").days).toHaveLength(29);
    expect(monthDays("2026-02").days).toHaveLength(28);
    // 1 December 2026 is a Tuesday, so one empty cell comes first.
    expect(monthDays("2026-12").offset).toBe(1);
  });
  it("counts only the chosen month", () => {
    const practice = [entry({}), entry({ kind: "at_work" }), entry({ occurred_on: "2026-11-30" })];
    const checkIns = [{ id: "1", headspace: "low" as const, recommended_id: null, occurred_on: "2026-12-02", created_at: "" }];
    expect(monthSummary("2026-12", checkIns, practice)).toEqual({ checkIns: 1, exercises: 1, workUses: 1 });
  });
  it("moves a skill through its stages", () => {
    const stage = (entries: PracticeRecord[]) => toolkitProgress(entries)[0];
    expect(stage([entry({}), entry({})])).toMatchObject({ stage: "exploring", daysLeft: 2 });
    const threeDays = ["01", "02", "03"].map(day => entry({ occurred_on: "2026-12-" + day }));
    expect(stage(threeDays)).toMatchObject({ stage: "practising", daysLeft: 0, workUsesLeft: 2 });
    const work = [entry({ kind: "at_work", helped: "yes" }), entry({ kind: "at_work", helped: "a_little" })];
    expect(stage(work)).toMatchObject({ stage: "toolkit", rated: 2, helped: 2 });
    expect(stage([entry({ kind: "at_work", helped: "not_today" })])).toMatchObject({ workUsesLeft: 2, rated: 1, helped: 0 });
  });
  it("skips entries whose toolkit was removed", () => expect(toolkitProgress([entry({ toolkit_id: null })])).toEqual([]));
});

describe("AI helper safety", () => {
  it.each(["I want to die", "I’ve thought about hurting myself", "I don’t want to be here anymore", "feeling suicidal", "I might OVERDOSE"])("notices danger: %s", text => {
    expect(mentionsDanger(text)).toBe(true);
  });
  it.each(["This deadline is killing me", "I want to dial in to the call", "Take my lunch break"])("does not overreact: %s", text => {
    expect(mentionsDanger(text)).toBe(false);
  });
  it.each(["DE", "fr", "GB", "CH", "NO"])("is off in %s", country => expect(countryAllowsHelper(country, true)).toBe(false));
  it("is on elsewhere, and unknown places count as blocked on the live site", () => {
    expect(countryAllowsHelper("MX", false)).toBe(true);
    expect(countryAllowsHelper(null, false)).toBe(false);
    expect(countryAllowsHelper(null, true)).toBe(true);
  });
});

describe("AI helper messages", () => {
  const valid = { headspace: "low", situationId: "stress", minutes: 5, note: " hi " };
  it("tidies a valid check-in", () => expect(parseCheckIn(valid)).toEqual({ ...valid, note: "hi" }));
  it.each([null, {}, { ...valid, headspace: "sad" }, { ...valid, situationId: "" }, { ...valid, minutes: 7 }, { ...valid, note: 1 }, { ...valid, note: "a".repeat(1001) }])("refuses %j", bad => {
    expect(parseCheckIn(bad)).toBeNull();
  });
  it("accepts only a real list", () => {
    expect(parseToDoList({ list: " a " })).toBe("a");
    for (const bad of [null, {}, { list: " " }, { list: ["a"] }, { list: "a".repeat(2001) }]) expect(parseToDoList(bad)).toBeNull();
  });

  const read = (data: object) => readCheckInReply(JSON.stringify(data), tools);
  const suggestion = { kind: "suggestion", reply: "Hi", toolkit_id: "reset", first_step: "Sit.", phrase: "“Pause.”" };
  it("reads a suggestion, filling gaps from the toolkit", () => {
    expect(read(suggestion)).toMatchObject({ toolkitId: "reset", phrase: "Pause.", firstStep: "Sit." });
    const reset = tools[at("reset")];
    expect(read({ ...suggestion, first_step: "", phrase: "" })).toMatchObject({ firstStep: reset.steps[0], phrase: reset.script.replace(/[“”]/g, "") });
  });
  it("refuses invented toolkits and empty answers", () => {
    expect(() => read({ ...suggestion, toolkit_id: "invented" })).toThrow();
    expect(() => read({ ...suggestion, reply: "" })).toThrow();
  });
  it("always uses the hand-written support message", () => {
    expect(read({ kind: "support", reply: "AI words" })).toBe(supportReply);
    expect(readToDoReply('{"kind":"support"}')).toBe(supportReply);
  });
  it("reads plans", () => {
    const plan = { kind: "plan", reply: "Due today.", priority: "a".repeat(300), first_step: "Open it", later: ["Rest", 4, " "] };
    const reply = readToDoReply(JSON.stringify(plan));
    expect(reply).toMatchObject({ kind: "plan", later: ["Rest"], reason: "Due today." });
    expect(reply.kind === "plan" && reply.priority).toHaveLength(200);
    expect(() => readToDoReply(JSON.stringify({ ...plan, priority: "" }))).toThrow();
    expect(() => readToDoReply("{}")).toThrow();
    expect(readToDoReply(JSON.stringify({ kind: "no-match", reply: "List tasks" }))).toEqual({ kind: "no-match", text: "List tasks" });
  });
});

describe("small rules", () => {
  it.each([["https://buy.stripe.com/abc", "https://buy.stripe.com/abc"], ["https://buy.stripe.com/", null], ["https://evil.example/abc", null], ["nonsense", null], ["", null]])("coffee link %s", (value, expected) => {
    vi.stubEnv("COFFEE_PAYMENT_LINK", value);
    expect(getCoffeeLink()).toBe(expected);
  });
  it("knows the feedback types", () => {
    expect(isFeedbackKind("idea")).toBe(true);
    expect(isFeedbackKind("toString")).toBe(false);
    expect(isFeedbackStatus("reviewed")).toBe(true);
    expect(isFeedbackStatus("deleted")).toBe(false);
  });
});

describe("search engine details", () => {
  it("leaves out public links until the site address is known", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ""); vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.resetModules();
    const { pageMetadata } = await import("../../app/seo");
    expect(pageMetadata({ title: "A", description: "B", path: "/a" }).alternates).toBeUndefined();
  });
  it("uses the site address and hides personal pages", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.com/");
    vi.resetModules();
    const { absoluteUrl, breadcrumbList, pageMetadata } = await import("../../app/seo");
    expect(absoluteUrl("/tools")).toBe("https://www.example.com/tools");
    expect(pageMetadata({ title: "A", description: "B", path: "/a", imageAlt: "C" })).toMatchObject({ title: "A | Unstuck", alternates: { canonical: "/a" } });
    expect(pageMetadata({ title: "A", description: "B", path: "/a", index: false }).robots).toEqual({ index: false, follow: true });
    expect(breadcrumbList([{ name: "Tools", path: "/tools" }]).itemListElement[0]).toMatchObject({ position: 1, item: "https://www.example.com/tools" });
  });
});
