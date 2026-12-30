import type { Metadata } from "next";
import { createClient, getLogin } from "../../lib/supabase/server";
import { pageMetadata } from "../seo";
import { DataControls } from "./data-controls";
import { loadProgress } from "./progress-store";
import { ProgressView } from "./progress-view";
import { SavedPanel } from "./saved-panel";
import { TurnOnProgress } from "./turn-on-progress";
import "./progress.css";
import { reportError } from "../../lib/report-error";

export const metadata: Metadata = pageMetadata({
  title: "My Progress",
  description: "See what helps you at work and the skills you are building with Unstuck.",
  path: "/progress",
  index: false,
});

async function readProgress() {
  const user = await getLogin();
  if (!user) return null;
  try {
    return await loadProgress(await createClient(), user.sub);
  } catch (error) {
    reportError("Could not load saved progress", error);
    return "error" as const;
  }
}

export default async function ProgressPage() {
  const progress = await readProgress();
  return <main className="site-width inner-page progress-page">
    <section className="center-hero compact-hero">
      <div className="eyebrow-pill"><span className="lime-dot"/>Private to you</div>
      <h1>My progress.</h1>
      <p>Notice what helps you, and watch your skills grow at your own pace.</p>
      <div className="hero-actions"><a className="action-secondary" href="#saved">See what I’ve saved</a></div>
    </section>
    {progress === null ? <><section className="surface content-panel progress-message">
      <h2>Log in to see your progress</h2>
      <p>Use the Log in button at the top of the page. You choose whether Unstuck saves your progress.</p>
    </section><SavedPanel/></> : progress === "error" ? <><section className="surface content-panel progress-message" role="alert">
      <h2>We couldn’t load your progress</h2>
      <p>Please refresh the page to try again.</p>
    </section><SavedPanel/><DataControls hasEntries/></> : <>
      <TurnOnProgress/>
      <ProgressView {...progress}/>
      <SavedPanel/>
      <DataControls hasEntries={progress.checkIns.length + progress.practice.length > 0}/>
    </>}
  </main>;
}
