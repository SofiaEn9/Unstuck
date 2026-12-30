import { act, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as kitActions from "../../app/kit-actions";
import { SaveToolButton } from "../../app/kit-panel";
import { connectAccountKit } from "../../app/kit-store";
import { KitSync } from "../../app/kit-sync";
import { GuidedPractice, ScenarioPractice } from "../../app/practice-interactions";
import * as actions from "../../app/progress/actions";
import { DataControls } from "../../app/progress/data-controls";
import { PracticeLog } from "../../app/progress/practice-log";
import { localDate } from "../../app/progress/progress-model";
import type { PracticeRecord } from "../../app/progress/progress-summary";
import { ProgressView } from "../../app/progress/progress-view";
import { SavedPanel } from "../../app/progress/saved-panel";
import { TurnOnProgress } from "../../app/progress/turn-on-progress";
import * as newsletterActions from "../../app/settings/newsletter-actions";
import * as profileActions from "../../app/settings/profile-actions";
import { ProfileSettings } from "../../app/settings/profile-settings";
import { tools } from "../../app/toolkit-data";
import { ToolDirectory } from "../../app/tool-directory";
import { member, show, toolAt } from "../support/render-app";

vi.mock("../../app/progress/actions", () => ({ saveCheckIn: vi.fn(), setProgressSaving: vi.fn(), savePractice: vi.fn(), ratePractice: vi.fn(), deleteEntry: vi.fn(), deleteAllProgress: vi.fn() }));
vi.mock("../../app/kit-actions", () => ({ addSavedItems: vi.fn(), removeSavedItem: vi.fn() }));
vi.mock("../../app/settings/newsletter-actions", () => ({ unsubscribeFromProfile: vi.fn() }));
vi.mock("../../app/settings/profile-actions", () => ({ updateDisplayName: vi.fn() }));

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const reset = tools[toolAt("reset")];
const good = { ok: true, id: "1" } as const, bad = { ok: false, reason: "error" } as const;

beforeEach(async () => {
  await connectAccountKit(null, tools);
  for (const action of [actions.setProgressSaving, actions.savePractice, actions.ratePractice, actions.deleteEntry]) vi.mocked(action).mockReset().mockResolvedValue(good);
  vi.mocked(actions.deleteAllProgress).mockReset().mockResolvedValue({ ok: true });
  vi.mocked(kitActions.addSavedItems).mockReset().mockResolvedValue({ ok: true });
  vi.mocked(kitActions.removeSavedItem).mockReset().mockResolvedValue({ ok: true });
});

describe("saving toolkits in the browser", () => {
  it("saves from the directory and lists it under saved", async () => {
    const { user } = show(<><ToolDirectory/><SavedPanel/></>);
    await user.click(button("Save " + reset.title));
    const panel = screen.getByRole("heading", { name: "What I’ve saved" }).closest("section")!;
    expect(within(panel).getByRole("link", { name: reset.title })).toBeVisible();
    await user.click(within(panel).getByRole("button", { name: /Remove/ }));
    expect(screen.getByText(/Nothing saved yet/)).toBeVisible();
  });
  it("still reads items saved by older versions, and ignores damaged data", () => {
    localStorage.setItem("unstuck-kit", JSON.stringify({ saved: [2, "gone", 2], scripts: "x", checked: [99] }));
    const { unmount } = show(<SavedPanel/>);
    expect(screen.getByRole("link", { name: reset.title })).toBeVisible();
    unmount();
    localStorage.setItem("unstuck-kit", "{broken");
    show(<SavedPanel/>);
    expect(screen.getByText(/Nothing saved yet/)).toBeVisible();
  });
  it("tells people when the browser refuses", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
    const { user } = show(<SaveToolButton index={0}/>);
    await user.click(button("Save this toolkit"));
    expect(screen.getByText(/Couldn’t update your saved items/)).toBeInTheDocument();
  });
});

describe("saving toolkits in an account", () => {
  it("moves browser items into the account after login", async () => {
    localStorage.setItem("unstuck-kit", JSON.stringify({ saved: ["reset"] }));
    show(<><KitSync items={[]}/><SavedPanel/></>, member);
    await waitFor(() => expect(kitActions.addSavedItems).toHaveBeenCalledWith([{ toolkitId: "reset", kind: "toolkit" }]));
    await waitFor(() => expect(JSON.parse(localStorage.getItem("unstuck-kit")!).saved).toEqual([]));
    expect(screen.getByText(/kept in your account/)).toBeVisible();
    expect(screen.getByRole("link", { name: reset.title })).toBeVisible();
  });
  it("undoes a change the account refused, and says so", async () => {
    vi.mocked(kitActions.addSavedItems).mockResolvedValue({ ok: false });
    const items: never[] = [];
    const { user } = show(<><KitSync items={items}/><SaveToolButton index={0}/></>, member);
    await user.click(button("Save this toolkit"));
    expect(await screen.findByText(/Couldn’t save/)).toBeVisible();
    expect(button("Save this toolkit")).toHaveAttribute("aria-pressed", "false");
  });
  it("removes from the account", async () => {
    const items = [{ toolkitId: tools[0].id, kind: "toolkit" as const }];
    const { user } = show(<><KitSync items={items}/><SaveToolButton index={0}/></>, member);
    await user.click(button("Remove from saved"));
    expect(kitActions.removeSavedItem).toHaveBeenCalledWith(items[0]);
    expect(button("Save this toolkit")).toBeVisible();
  });
});

describe("exercises", () => {
  it("tracks steps, finishes, rates and starts again", async () => {
    const { user } = show(<GuidedPractice toolkitId="reset" steps={["One", "Two"]} reflection="How was it?"/>, member);
    await user.click(screen.getByLabelText("One"));
    expect(screen.getByText("1 of 2 steps complete")).toBeVisible();
    await user.type(screen.getByLabelText("Reflect on the exercise"), "My private note");
    await user.click(button("Finish exercise"));
    await user.click(await screen.findByRole("button", { name: "A little" }));
    expect(actions.ratePractice).toHaveBeenCalledWith("1", "a_little");
    expect(await screen.findByText("Thanks, your answer is saved.")).toBeVisible();
    // The written reflection must never leave the browser.
    expect(JSON.stringify(vi.mocked(actions.savePractice).mock.calls)).not.toContain("private note");
    await user.click(button("Do it again"));
    expect(screen.getByText("0 of 2 steps complete")).toBeVisible();
  });
  it("explains a rating that was not saved", async () => {
    vi.mocked(actions.ratePractice).mockResolvedValueOnce(bad).mockRejectedValueOnce(new Error("offline"));
    const { user } = show(<PracticeLog toolkitId="reset" kind="at_work"/>, member);
    await user.click(button("I used this at work"));
    for (const choice of ["Yes", "Not today"]) {
      await user.click(await screen.findByRole("button", { name: choice }));
      expect(await screen.findByText(/Couldn’t save your answer/)).toBeVisible();
      expect(button(choice)).toHaveAttribute("aria-pressed", "false");
    }
  });
  it("switches scenarios, and copies and saves a phrase", async () => {
    const { user } = show(<ScenarioPractice scenario="First story" alternative="Second story" before="B" script="“Say this.”" index={0}/>);
    await user.click(button("Scenario 2"));
    expect(screen.getByText("Second story")).toBeVisible();
    await user.click(button("Copy phrase"));
    expect(await navigator.clipboard.readText()).toBe("Say this.");
    await user.click(button("Save phrase"));
    expect(button("Remove saved phrase")).toBeVisible();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error());
    await user.click(button("Copy phrase"));
    expect(await screen.findByText(/Copy isn’t available/)).toBeVisible();
  });
});

describe("progress page", () => {
  const today = localDate();
  const practice = (id: string, change: Partial<PracticeRecord> = {}): PracticeRecord => ({ id, toolkit_id: "reset", kind: "at_work", helped: "yes", occurred_on: today, created_at: id, ...change });
  const checkIns = [{ id: "c1", headspace: "low" as const, recommended_id: "reset", occurred_on: today, created_at: "1" }, { id: "c0", headspace: "tense" as const, recommended_id: null, occurred_on: "2020-01-15", created_at: "0" }];

  it("shows what helps and lets people look back", async () => {
    const { user } = show(<ProgressView checkIns={checkIns} practice={[practice("1"), practice("2", { helped: "not_today" }), practice("3"), practice("4", { toolkit_id: "stress", kind: "exercise" })]}/>, member);
    expect(screen.getByText("Helped 2 of the 3 times you rated it")).toBeVisible();
    expect(screen.getByText("Rate it 2 more times to see how often it helps")).toBeVisible();
    await user.click(button(/^\w+ \d+: Low & Drained$/));
    expect(screen.getByText(/· suggested/, { selector: ".mood-detail li" })).toBeVisible();
    await user.click(button("Previous month"));
    expect(screen.getByText("No check-ins this month.")).toBeVisible();
    expect(button("Next month")).toBeEnabled();
  });
  it("deletes one entry only after asking", async () => {
    const { user } = show(<ProgressView checkIns={checkIns} practice={[]}/>, member);
    await user.click(screen.getByText(/See or delete this month’s entries/));
    await user.click(button(/^Delete Check-in/));
    await user.click(button("Keep"));
    expect(actions.deleteEntry).not.toHaveBeenCalled();
    await user.click(button(/^Delete Check-in/));
    vi.mocked(actions.deleteEntry).mockResolvedValueOnce(bad);
    await user.click(button("Delete for good"));
    expect(await screen.findByText(/Couldn’t delete this entry/)).toBeVisible();
    await user.click(button("Delete for good"));
    expect(actions.deleteEntry).toHaveBeenLastCalledWith("check-in", "c1");
    expect(await screen.findByText("Entry deleted.")).toBeVisible();
  });
  it("invites new people to start", () => {
    show(<ProgressView checkIns={[]} practice={[]}/>, member);
    expect(screen.getByRole("link", { name: "Start a check-in" })).toBeVisible();
  });
  it("deletes everything only after asking", async () => {
    vi.mocked(actions.deleteAllProgress).mockResolvedValueOnce({ ok: false });
    const { user } = show(<DataControls hasEntries/>, member);
    await user.click(button("Delete all my progress"));
    await user.click(button("Delete everything"));
    expect(await screen.findByText(/Couldn’t delete everything/)).toBeVisible();
    await user.click(button("Delete everything"));
    expect(await screen.findByText("All your progress has been deleted.")).toBeVisible();
  });
  it("turns saving off and on", async () => {
    vi.mocked(actions.setProgressSaving).mockResolvedValueOnce(bad);
    const { user, unmount } = show(<DataControls hasEntries={false}/>, member);
    await user.click(button("Turn off progress saving"));
    expect(await screen.findByText(/Couldn’t turn off saving/)).toBeVisible();
    await user.click(button("Turn off progress saving"));
    expect(await screen.findByText("Progress saving is off.")).toBeVisible();
    unmount();
    const second = show(<TurnOnProgress/>, { ...member, saveProgress: false });
    vi.mocked(actions.setProgressSaving).mockRejectedValueOnce(new Error());
    await second.user.click(button("Save my progress"));
    expect(await screen.findByText(/Couldn’t turn on saving/)).toBeVisible();
    await second.user.click(button("Save my progress"));
    expect(actions.setProgressSaving).toHaveBeenLastCalledWith(true);
  });
});

describe("profile settings", () => {
  it("changes a name, keeping the form open after a problem", async () => {
    vi.mocked(profileActions.updateDisplayName).mockResolvedValueOnce({ ok: false, message: "Not saved." }).mockResolvedValueOnce({ ok: true, message: "Saved." });
    const { user } = show(<ProfileSettings/>, member);
    await user.click(button("Edit name"));
    await user.clear(screen.getByLabelText("Name"));
    await user.type(screen.getByLabelText("Name"), "Ada L");
    await user.click(button("Save name"));
    expect(await screen.findByText("Not saved.")).toBeVisible();
    await user.click(button("Save name"));
    expect(await screen.findByText("Saved.")).toBeVisible();
    expect(profileActions.updateDisplayName).toHaveBeenLastCalledWith("Ada L");
    expect(screen.queryByLabelText("Name")).toBeNull();
  });
  it("unsubscribes from the newsletter", async () => {
    vi.mocked(newsletterActions.unsubscribeFromProfile).mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ ok: true, message: "Gone." });
    const { user } = show(<ProfileSettings/>, member);
    await user.click(screen.getByRole("checkbox"));
    expect(await screen.findByText(/Could not unsubscribe/)).toBeVisible();
    await user.click(screen.getByRole("checkbox"));
    expect(await screen.findByText("Gone.")).toBeVisible();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });
});

it("hides an announcement of a problem after a few seconds", () => {
  vi.useFakeTimers();
  try {
    show(null);
    act(() => { window.dispatchEvent(new CustomEvent("unstuck-problem", { detail: "Oh no" })); });
    expect(screen.getByRole("alert")).toHaveTextContent("Oh no");
    act(() => { vi.advanceTimersByTime(8000); });
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  } finally { vi.useRealTimers(); }
});
