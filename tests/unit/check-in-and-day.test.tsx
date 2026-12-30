import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CheckInPanel } from "../../app/check-in-panel";
import { chosenFeeling, startCheckInWith } from "../../app/check-in-start";
import { CheckInScreen } from "../../app/check-in/screen";
import { DayPlan } from "../../app/daily-rhythm/day-plan";
import { FeelingPicker } from "../../app/feeling-picker";
import * as actions from "../../app/progress/actions";
import { ToolkitProvider } from "../../app/toolkit-context";
import { member, show } from "../support/render-app";
import { render } from "@testing-library/react";

vi.mock("../../app/progress/actions", () => ({ saveCheckIn: vi.fn(), setProgressSaving: vi.fn(), savePractice: vi.fn(), ratePractice: vi.fn() }));
const answer = (body: object, status = 200) => vi.mocked(fetch).mockResolvedValueOnce(Response.json(body, { status }));
const button = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => {
  startCheckInWith(null);
  vi.mocked(actions.saveCheckIn).mockResolvedValue({ ok: true, id: "1" });
  vi.mocked(actions.setProgressSaving).mockResolvedValue({ ok: true, id: "1" });
});

async function answerThree(user: ReturnType<typeof show>["user"], minutes = "5 minutes") {
  await user.click(button(/Low & Drained/));
  await user.click(button(/Managing stress/i));
  await user.click(button(minutes));
}

describe("check-in", () => {
  it("leads from three answers to a matching toolkit", async () => {
    const { user } = show(<CheckInScreen showHelper={false}/>);
    expect(screen.getByText(/Step 1 of 3/)).toBeVisible();
    await answerThree(user);
    expect(screen.getByRole("link", { name: "Open toolkit" })).toHaveAttribute("href", "/toolkit/pause-and-reset");
    expect(screen.getByText(/This wasn’t saved. Log in/)).toBeVisible();
    expect(screen.getByRole("link", { name: /instead/ })).toHaveAttribute("href", "/toolkit/managing-stress");
    await user.click(button("Save this toolkit"));
    expect(button("Remove from saved")).toHaveAttribute("aria-pressed", "true");
    await user.click(button("Start over"));
    expect(screen.getByText(/Step 1 of 3/)).toBeVisible();
  });
  it("lets people go back, and starts from a feeling chosen on the home page", async () => {
    startCheckInWith(3);
    const { user } = show(<CheckInPanel showHelper={false}/>);
    expect(screen.getByText(/Step 2 of 3/)).toBeVisible();
    expect(chosenFeeling()).toBeNull();
    await user.click(button("Back"));
    expect(screen.getByRole("heading", { name: "How are you feeling right now?" })).toHaveFocus();
  });
  it("saves the answers of someone who turned saving on", async () => {
    const { user } = show(<CheckInPanel showHelper={false}/>, member);
    await answerThree(user, "10 minutes");
    expect(await screen.findByText(/Saved privately/)).toBeVisible();
    expect(actions.saveCheckIn).toHaveBeenCalledWith(expect.objectContaining({ headspace: "low", situationId: "stress", recommendedId: "reset", minutes: 10 }));
  });
  it("offers to save once, and respects Not now", async () => {
    const { user } = show(<CheckInPanel showHelper={false}/>, { ...member, saveProgress: false });
    await answerThree(user);
    await user.click(button("Not now"));
    expect(screen.getByText(/You can turn on saving/)).toBeVisible();
    await user.click(button("Start over"));
    await answerThree(user);
    expect(screen.queryByRole("button", { name: "Save my progress" })).toBeNull();
    expect(actions.saveCheckIn).not.toHaveBeenCalled();
  });
  it("turns saving on when accepted, and can try again after a problem", async () => {
    vi.mocked(actions.saveCheckIn).mockRejectedValueOnce(new Error("offline"));
    const { user } = show(<CheckInPanel showHelper={false}/>, { ...member, saveProgress: false });
    await answerThree(user);
    await user.click(button("Save my progress"));
    expect(await screen.findByText(/Couldn’t save this/)).toBeVisible();
    await user.click(button("Try again"));
    expect(await screen.findByText(/Saved privately/)).toBeVisible();
  });
  it("explains when there are no toolkits", () => {
    render(<ToolkitProvider tools={[]}><CheckInPanel showHelper={false}/></ToolkitProvider>);
    expect(screen.getByText("No toolkits available")).toBeVisible();
  });
});

describe("check-in with AI", () => {
  it("shows the suggestion and saves the suggested toolkit", async () => {
    answer({ kind: "suggestion", text: "Time to protect your evening.", toolkitId: "boundary", firstStep: "Close the laptop.", phrase: "I can do that tomorrow." });
    const { user } = show(<CheckInPanel showHelper/>, member);
    await answerThree(user);
    await user.type(screen.getByLabelText(/What’s going on/), "Deadline moved");
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByText("Time to protect your evening.")).toBeVisible();
    expect(screen.getByText(/can make mistakes/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Open toolkit" })).toHaveAttribute("href", "/toolkit/setting-boundaries");
    expect(actions.saveCheckIn).toHaveBeenCalledWith(expect.objectContaining({ recommendedId: "boundary" }));
  });
  it("shows support, and saves nothing, when someone may be in danger", async () => {
    answer({ kind: "support", text: "Please contact someone you trust." });
    const { user } = show(<CheckInPanel showHelper/>, member);
    await answerThree(user);
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByRole("heading", { name: "You deserve support with this" })).toHaveFocus();
    expect(actions.saveCheckIn).not.toHaveBeenCalled();
  });
  it("falls back to the normal match, and offers another try only when it can help", async () => {
    answer({ error: "Busy.", tomorrow: false }, 503);
    const { user } = show(<CheckInPanel showHelper/>);
    await answerThree(user);
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByText(/Busy. Here is our standard match/)).toBeVisible();
    await user.click(button("Try the AI again"));
    answer({ error: "Used up.", tomorrow: true }, 429);
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByText(/Used up/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Try the AI again" })).toBeNull();
  });
  it("never contacts the AI when skipped", async () => {
    const { user } = show(<CheckInPanel showHelper/>);
    await answerThree(user);
    await user.click(button("Skip the AI"));
    expect(screen.getByRole("link", { name: "Open toolkit" })).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("shows a message for unrelated notes, and for a lost connection", async () => {
    answer({ kind: "no-match", text: "I can only help with work." });
    const { user } = show(<CheckInPanel showHelper/>);
    await answerThree(user);
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByText("I can only help with work.")).toBeVisible();
    await user.click(button("Start over"));
    await answerThree(user);
    await user.click(button("Get an AI suggestion"));
    expect(await screen.findByText(/Couldn’t connect to the AI helper/)).toBeVisible();
  });
});

it("feeling picker links every feeling to the check-in", () => {
  show(<FeelingPicker/>);
  expect(screen.getAllByRole("link").filter(link => link.getAttribute("href") === "/check-in")).toHaveLength(5);
});

describe("day plan", () => {
  it("keeps a priority, marks it done and lets it change", async () => {
    const { user } = show(<DayPlan showHelper={false}/>);
    await user.type(screen.getByLabelText("My priority today"), "Finish the brief");
    await user.click(button("Save priority"));
    await user.click(screen.getByRole("checkbox", { name: "I’ve finished my priority" }));
    expect(screen.getByText("Nice work. Priority done.")).toBeVisible();
    await user.click(button("Change priority"));
    await user.click(button("Use this"));
    expect(screen.getByRole("checkbox", { name: "I’ve finished my priority" })).not.toBeChecked();
  });
  it("closes the day after the note and the whole checklist", async () => {
    const { user } = show(<DayPlan showHelper={false}/>);
    await user.type(screen.getByLabelText("First thing next time"), "Reply to Ana");
    await user.click(button("Save for next time"));
    for (const box of screen.getAllByRole("checkbox")) await user.click(box);
    expect(screen.getByText("Your day is closed. The rest can wait.")).toBeVisible();
    await user.click(button("Change"));
    expect(screen.queryByText("Your day is closed. The rest can wait.")).toBeNull();
  });
  it("suggests yesterday's note on a new day", () => {
    localStorage.setItem("unstuck-kit", JSON.stringify({ day: "2020-01-01", intention: "Old", done: true, tomorrow: "Call Sam", checked: [0] }));
    show(<DayPlan showHelper={false}/>);
    expect(within(screen.getByText("Carried over from last time").parentElement!).getByText("Call Sam")).toBeVisible();
    for (const box of screen.getAllByRole("checkbox")) expect(box).not.toBeChecked();
  });
  it("says so when the browser cannot store anything", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("full"); });
    const { user } = show(<DayPlan showHelper={false}/>);
    await user.click(screen.getAllByRole("checkbox")[0]);
    expect(screen.getByText(/Couldn’t save this/)).toBeVisible();
  });
});

describe("untangling a to-do list", () => {
  const open = async () => {
    const view = show(<DayPlan showHelper/>);
    await view.user.click(button("Untangle my to-do list"));
    return view;
  };
  it("turns a list into today's priority", async () => {
    const { user } = await open();
    await user.click(button("Find my priority"));
    expect(screen.getByText("Write down a few things on your mind first.")).toBeVisible();
    await user.type(screen.getByLabelText("What’s on your mind?"), "contract, travel");
    answer({ kind: "plan", priority: "Send the contract", reason: "It is due.", firstStep: "Open it.", later: ["Book travel"] });
    await user.click(button("Find my priority"));
    await user.click(await screen.findByRole("button", { name: "Save as my priority today" }));
    expect(screen.getByText("Saved as your priority today.")).toBeVisible();
    await user.click(button("Close"));
    expect(screen.getByText("Send the contract")).toBeVisible();
  });
  it("keeps the list after a problem", async () => {
    const { user } = await open();
    await user.type(screen.getByLabelText("What’s on your mind?"), "contract");
    answer({ kind: "no-match", text: "What do you need to do?" });
    await user.click(button("Find my priority"));
    expect(await screen.findByText("What do you need to do?")).toBeVisible();
    await user.click(button("Find my priority"));
    expect(await screen.findByText(/Your list is still here/)).toBeVisible();
    expect(screen.getByLabelText("What’s on your mind?")).toHaveValue("contract");
  });
  it("shows support when needed", async () => {
    const { user } = await open();
    await user.type(screen.getByLabelText("What’s on your mind?"), "help");
    answer({ kind: "support", text: "Please reach out." });
    await user.click(button("Find my priority"));
    expect(await screen.findByText("Please reach out.")).toBeVisible();
    await user.click(button("Close"));
    await waitFor(() => expect(button("Untangle my to-do list")).toBeVisible());
  });
});
