import { act, fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as feedbackActions from "../../app/admin/feedback/actions";
import { FeedbackActions } from "../../app/admin/feedback/feedback-actions";
import { SubscriberAdmin } from "../../app/admin/newsletter/subscriber-admin";
import { ToolkitAdmin } from "../../app/admin/toolkits/toolkit-admin";
import { startSound } from "../../app/ambient-sounds";
import { FocusStudio } from "../../app/focus-studio";
import { ConfirmForm } from "../../app/newsletter/confirm/confirm-form";
import * as confirmActions from "../../app/newsletter/confirm/actions";
import { NewsletterForm } from "../../app/newsletter-form";
import { PageLoading } from "../../app/page-loading";
import { shareSize, toolArt } from "../../app/share-image";
import { ShareLinks } from "../../app/share-links";
import { SiteFooter } from "../../app/site-footer";
import { SiteHeader } from "../../app/site-header";
import { tools } from "../../app/toolkit-data";
import { ToolkitFeedback } from "../../app/toolkit-feedback";
import { toolkitVideos } from "../../app/toolkit-videos";
import { ToolDirectory } from "../../app/tool-directory";
import { VideoEmbed } from "../../app/video-embed";
import { show, toolAt } from "../support/render-app";

const place = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => place.path }));
vi.mock("../../app/admin/feedback/actions", () => ({ changeFeedbackStatus: vi.fn(), removeFeedback: vi.fn() }));
vi.mock("../../app/newsletter/confirm/actions", () => ({ confirmSubscription: vi.fn() }));
const answer = (body: object, status = 200) => vi.mocked(fetch).mockResolvedValueOnce(Response.json(body, { status }));
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const lastRequest = () => { const [url, init] = vi.mocked(fetch).mock.lastCall!; return { url, method: init?.method, body: JSON.parse(String(init?.body ?? null)) }; };
beforeEach(() => { place.path = "/"; });

describe("header", () => {
  it("offers login to visitors and explains a failed one", async () => {
    window.history.replaceState(null, "", "/?authError=callback");
    const onLogin = vi.fn().mockRejectedValue(new Error());
    const { user } = show(<SiteHeader onLogin={onLogin}/>);
    expect(await screen.findByText("Could not log in. Please try again.")).toBeVisible();
    expect(window.location.search).toBe("");
    expect(screen.queryByRole("link", { name: "My Progress" })).toBeNull();
    await user.click(button("Continue with Google"));
    expect(onLogin).toHaveBeenCalledOnce();
    expect(await screen.findByText("Could not log in. Please try again.")).toBeVisible();
    expect(button("Continue with Google")).toBeEnabled();
    await user.click(button("Close login dialog"));
  });
  it("shows the admin link only to admins", async () => {
    const onLogout = vi.fn();
    const account = { name: "Ada Lovelace", email: "ada@example.com" };
    const { user, update } = show(<SiteHeader account={account} onLogout={onLogout}/>);
    await user.click(screen.getByLabelText("Open profile menu for Ada Lovelace"));
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
    await user.click(button("Log out"));
    expect(onLogout).toHaveBeenCalled();
    update(<SiteHeader account={{ ...account, isAdmin: true }}/>);
    expect(screen.getByText("Admin")).toHaveAttribute("href", "/admin/toolkits");
  });
  it("opens the phone menu and closes it with Escape or a tap elsewhere", async () => {
    const { user } = show(<><SiteHeader/><p>Outside</p></>);
    const toggle = button("Open navigation menu");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    await user.click(screen.getByText("Outside"));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
  it("searches toolkits from anywhere", async () => {
    const { user } = show(<SiteHeader/>);
    await user.click(button("Search tools"));
    const box = screen.getByLabelText("Find a toolkit");
    expect(box).toHaveFocus();
    await user.type(box, "setting boundaries");
    expect(screen.getByRole("link", { name: /^Setting boundaries/ })).toHaveAttribute("href", "/toolkit/setting-boundaries");
    await user.clear(box); await user.type(box, "xyzzy");
    expect(screen.getByText(/No matching tools/)).toBeVisible();
    await user.click(button("Close search"));
    expect(button("Search tools")).toHaveFocus();
  });
});

it("footer shows account links after login and the coffee button when set up", () => {
  vi.stubEnv("COFFEE_PAYMENT_LINK", "https://buy.stripe.com/test_1");
  show(<SiteFooter loggedIn/>);
  expect(screen.getByRole("link", { name: "Settings" })).toBeVisible();
  expect(screen.getByRole("link", { name: /Buy me a coffee/ })).toHaveAttribute("href", "https://buy.stripe.com/test_1");
});

it("tool directory filters by category and words", async () => {
  const { user } = show(<ToolDirectory/>);
  expect(screen.getByText(`${tools.length} toolkits`)).toBeVisible();
  await user.click(button("Planning & delivery"));
  expect(screen.getByRole("link", { name: "Prioritizing tasks" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Managing stress" })).toBeNull();
  await user.type(screen.getByLabelText("Search toolkits"), "xyzzy");
  expect(screen.getByText("0 toolkits")).toBeVisible();
});

describe("newsletter", () => {
  const fill = async (user: ReturnType<typeof show>["user"]) => {
    await user.type(screen.getByLabelText("First name"), "Ada");
    await user.type(screen.getByLabelText("Email address"), "ada@example.com");
    await user.click(button("Subscribe"));
  };
  it("asks people to check their inbox", async () => {
    answer({ ok: true });
    const { user } = show(<NewsletterForm/>);
    await fill(user);
    expect(await screen.findByText(/Check your inbox/)).toBeVisible();
    expect(lastRequest().body).toEqual({ firstName: "Ada", email: "ada@example.com" });
  });
  it("shows problems", async () => {
    answer({ error: "Too many attempts." }, 429);
    const { user } = show(<NewsletterForm/>);
    await fill(user);
    expect(await screen.findByText("Too many attempts.")).toBeVisible();
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError());
    await user.click(button("Subscribe"));
    expect(await screen.findByText(/Couldn’t connect/)).toBeVisible();
  });
  it.each(["/settings", "/admin/users"])("stays out of the way on %s", path => {
    place.path = path;
    show(<NewsletterForm/>);
    expect(screen.queryByRole("button", { name: "Subscribe" })).toBeNull();
  });
  it("confirms, retries and explains old links", async () => {
    vi.mocked(confirmActions.confirmSubscription).mockResolvedValueOnce("error").mockResolvedValueOnce("confirmed");
    const { user, unmount } = show(<ConfirmForm token="abc"/>);
    await user.click(button("Confirm subscription"));
    expect(await screen.findByText(/couldn’t confirm/)).toBeVisible();
    await user.click(button("Confirm subscription"));
    expect(await screen.findByText(/You’re subscribed/)).toBeVisible();
    unmount();
    vi.mocked(confirmActions.confirmSubscription).mockResolvedValueOnce("invalid");
    const next = show(<ConfirmForm token="old"/>);
    await next.user.click(button("Confirm subscription"));
    expect(await screen.findByText(/expired or was already used/)).toBeVisible();
  });
});

it("sends toolkit feedback, keeping the message after a problem", async () => {
  const { user } = show(<ToolkitFeedback toolkitId="reset" title="Pause and reset"/>);
  await user.click(button(/Have a suggestion/));
  await user.type(screen.getByLabelText("Your message"), "Nice");
  await user.click(screen.getByLabelText("Problem"));
  answer({ error: "Not now." }, 500);
  await user.click(button("Send feedback"));
  expect(await screen.findByText("Not now.")).toBeVisible();
  await user.click(button("Send feedback"));
  expect(await screen.findByText(/Couldn’t connect/)).toBeVisible();
  answer({ ok: true });
  await user.click(button("Send feedback"));
  expect(await screen.findByText(/Thank you/)).toBeVisible();
  expect(lastRequest().body).toMatchObject({ toolkitId: "reset", kind: "problem", message: "Nice", website: "" });
});

it("contacts YouTube only after pressing play", async () => {
  const { user, container } = show(<VideoEmbed video={toolkitVideos.reset!}/>);
  expect(container.querySelector("iframe")).toBeNull();
  await user.click(button(/Play video/));
  expect(container.querySelector("iframe")!.src).toContain("youtube-nocookie.com");
});

it("shares links, copies them and explains problems", async () => {
  const share = vi.fn().mockRejectedValueOnce(new DOMException("", "AbortError")).mockRejectedValueOnce(new Error());
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  const { user } = show(<ShareLinks url="https://a.test/?b=c" title="Hi there" heading="Share"/>);
  expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", expect.stringContaining("https%3A%2F%2Fa.test"));
  await user.click(button("Copy link"));
  expect(await navigator.clipboard.readText()).toBe("https://a.test/?b=c");
  expect(button("Link copied")).toBeVisible();
  await user.click(button("More options"));
  expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  await user.click(button("More options"));
  expect(await screen.findByText(/share menu couldn’t be opened/)).toBeVisible();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error());
  await user.click(button("Link copied"));
  expect(await screen.findByText(/link couldn’t be copied/)).toBeVisible();
  Reflect.deleteProperty(navigator, "share");
});

it("shows a loading message only for slow page changes", () => {
  vi.useFakeTimers();
  try {
    show(<><PageLoading/><a href="/tools" onClick={event => event.preventDefault()}>Go</a></>);
    fireEvent.click(screen.getByText("Go"));
    act(() => { vi.advanceTimersByTime(299); });
    expect(screen.queryByText(/Take a breath/)).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByText(/Take a breath/)).toBeVisible();
    act(() => { window.dispatchEvent(new PopStateEvent("popstate")); });
    expect(screen.queryByText(/Take a breath/)).toBeNull();
  } finally { vi.useRealTimers(); }
});

it("picks a drawing for each share image", () => {
  expect(shareSize).toEqual({ width: 1200, height: 630 });
  expect(toolArt()).toBe("wellbeing");
  expect(toolArt(tools[toolAt("start")])).toBe("steps");
  expect(toolArt({ ...tools[0], category: "Planning & delivery" })).toBe("planning");
});

// jsdom has no sound, so this records what the app asks the browser to play.
function fakeAudio() {
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const param = () => ({ value: 0, setTargetAtTime: vi.fn(), setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn() });
  const node = () => ({ connect: vi.fn((next: unknown) => next), disconnect: vi.fn(), gain: param(), frequency: param(), Q: param(), detune: param(), pan: param() });
  const source = () => { const made = { ...node(), start: vi.fn(), stop: vi.fn() }; sources.push(made); return made; };
  const context = {
    state: "running", sampleRate: 1000, currentTime: 0, destination: {}, resume: vi.fn(), close: vi.fn(),
    createGain: node, createBiquadFilter: node, createStereoPanner: node, createOscillator: source, createBufferSource: source,
    createBuffer: (_: number, length: number) => { const data = new Float32Array(length); return { getChannelData: () => data }; },
  };
  return { context, sources };
}

describe("focus timer", () => {
  it("counts down, pauses, finishes and rings", () => {
    const { context, sources } = fakeAudio();
    vi.stubGlobal("AudioContext", function () { return context; });
    vi.useFakeTimers();
    try {
      show(<FocusStudio/>);
      fireEvent.click(button("15 minutes"));
      expect(screen.getByRole("timer")).toHaveTextContent("15:00");
      fireEvent.click(button("Start focus"));
      act(() => { vi.advanceTimersByTime(60_000); });
      expect(screen.getByRole("timer")).toHaveTextContent("14:00");
      fireEvent.click(button("Pause"));
      act(() => { vi.advanceTimersByTime(60_000); });
      expect(screen.getByRole("timer")).toHaveTextContent("14:00");
      fireEvent.click(button("Resume"));
      act(() => { vi.advanceTimersByTime(14 * 60_000); });
      expect(screen.getByText("Your countdown is complete.")).toBeVisible();
      expect(sources).toHaveLength(4);
      fireEvent.click(button("Reset"));
      expect(screen.getByRole("timer")).toHaveTextContent("15:00");
    } finally { vi.useRealTimers(); }
  });
  it("guides breathing and stays silent when the chime is off", () => {
    vi.useFakeTimers();
    try {
      show(<FocusStudio resetMode/>);
      fireEvent.click(screen.getByLabelText(/Soft chime/));
      fireEvent.click(button("Start break"));
      expect(screen.getByText("Breathe in")).toBeVisible();
      act(() => { vi.advanceTimersByTime(4000); });
      expect(screen.getByText("Breathe out")).toBeVisible();
      act(() => { vi.advanceTimersByTime(120_000); });
      expect(screen.getByText("Well done")).toBeVisible();
    } finally { vi.useRealTimers(); }
  });
  it("plays one sound at a time", () => {
    const { context, sources } = fakeAudio();
    vi.stubGlobal("AudioContext", function () { return context; });
    show(<FocusStudio/>);
    fireEvent.click(button(/Brown Noise/));
    fireEvent.change(screen.getByLabelText("Volume"), { target: { value: "20" } });
    fireEvent.click(button(/Warm Chords/));
    expect(sources[0].stop).toHaveBeenCalled();
    expect(button(/Warm Chords/)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button(/Warm Chords/));
    expect(button(/Warm Chords/)).toHaveAttribute("aria-pressed", "false");
  });
  it.each(["rain", "waves", "wind", "fire", "brown", "chords"] as const)("can start and stop %s", type => {
    const { context, sources } = fakeAudio();
    startSound(context as unknown as AudioContext, type, 50).stop();
    expect(sources.length).toBeGreaterThan(0);
    for (const source of sources) { expect(source.start).toHaveBeenCalledOnce(); expect(source.stop).toHaveBeenCalledOnce(); }
  });
});

describe("admin screens", () => {
  const ada = { email: "ada@example.com", first_name: "Ada", subscribed_at: "2026-12-01T00:00:00Z" };
  it("manage subscribers", async () => {
    answer({ subscribers: [ada], total: 1 });
    const { user } = show(<SubscriberAdmin/>);
    expect(await screen.findByText("ada@example.com")).toBeVisible();
    await user.click(button("Edit"));
    await user.clear(screen.getByLabelText("First name")); await user.type(screen.getByLabelText("First name"), "Ada M");
    answer({ error: "Already exists." }, 409);
    await user.click(button("Save subscriber"));
    expect(await screen.findByText("Already exists.")).toBeVisible();
    answer({ ok: true }); answer({ subscribers: [{ ...ada, first_name: "Ada M" }], total: 1 });
    await user.click(button("Save subscriber"));
    expect(await screen.findByText("Ada M")).toBeVisible();
    await user.click(button("Delete"));
    answer({ ok: true }); answer({ subscribers: [], total: 0 });
    await user.click(button("Confirm deletion"));
    expect(await screen.findByText("No subscribers yet.")).toBeVisible();
    await user.click(button("Add subscriber"));
    await user.type(screen.getByLabelText("First name"), "Eve"); await user.type(screen.getByLabelText("Email address"), "eve@example.com");
    answer({ ok: true }); answer({ subscribers: [], total: 0 });
    await user.click(button("Save subscriber"));
    expect(await screen.findByText("Subscriber added.")).toBeVisible();
    answer({ subscribers: [], total: 0 });
    await user.type(screen.getByLabelText("Search subscribers"), "z");
    expect(await screen.findByText("No subscribers match these filters.")).toBeVisible();
  });
  it("tell people without access to log in", async () => {
    answer({ error: "No" }, 403); answer({ error: "No" }, 403);
    show(<><SubscriberAdmin/><ToolkitAdmin/></>);
    expect(await screen.findByText("Log in with an admin account to manage subscribers.")).toBeVisible();
    expect(await screen.findByText("Log in with an admin account to manage toolkits.")).toBeVisible();
  });
  it("manage toolkits", async () => {
    const managed = tools.slice(0, 2).map((tool, sort_order) => ({ ...tool, sort_order, icon: "help", category: "Communication", example: { before: "B", alternative: "L", reflection: "R" } }));
    answer({ toolkits: managed });
    const { user } = show(<ToolkitAdmin/>);
    const row = (await screen.findByText(managed[0].title)).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: "Edit" }));
    await user.click(screen.getAllByRole("button", { name: "Move down" })[0]);
    expect(screen.getByLabelText("Step 1")).toHaveValue(managed[0].steps[1]);
    await user.click(button("Add step"));
    await user.type(screen.getByLabelText("Step 4"), "Rest");
    answer({ id: managed[0].id }); answer({ toolkits: managed });
    await user.click(button(/^Save/));
    expect(await screen.findByText("Toolkit updated.")).toBeVisible();
    const saved = vi.mocked(fetch).mock.calls.find(([, init]) => init?.method === "PATCH")![1]!;
    expect(JSON.parse(String(saved.body)).tool.steps).toEqual([managed[0].steps[1], managed[0].steps[0], managed[0].steps[2], "Rest"]);
    await user.type(screen.getByRole("searchbox"), "xyzzy");
    expect(screen.queryByText(managed[0].title)).toBeNull();
  });
  it("review feedback, and ask before deleting", async () => {
    vi.mocked(feedbackActions.changeFeedbackStatus).mockResolvedValue({ ok: false });
    vi.mocked(feedbackActions.removeFeedback).mockResolvedValue({ ok: true });
    const { user } = show(<FeedbackActions id="1" status="new"/>);
    await user.click(button("Mark as reviewed"));
    expect(await screen.findByText(/Couldn’t save this change/)).toBeVisible();
    await user.click(button("Delete"));
    await user.click(button("Cancel"));
    expect(feedbackActions.removeFeedback).not.toHaveBeenCalled();
    await user.click(button("Delete"));
    await user.click(button("Confirm deletion"));
    expect(feedbackActions.removeFeedback).toHaveBeenCalledWith("1");
  });
});
