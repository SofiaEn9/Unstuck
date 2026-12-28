import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import { RhythmChecklist } from "../kit-panel";
import { DailyIntention } from "../practice-interactions";
export const metadata: Metadata = pageMetadata({
  title: "Daily Work Planner and End-of-Day Checklist",
  description: "Plan your workday around one realistic priority, then wind down with a simple end-of-day checklist. Your progress is saved in your browser.",
  path: "/daily-rhythm",
});
export default function Page(){return <main className="site-width inner-page">
 <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Rhythm</div><h1>Shape your workday.</h1><p>Plan your workday around one intention and close it with a clear next step.</p></section>
 <div className="narrow-content rhythm-stack"><DailyIntention/><RhythmChecklist/></div>
 </main>;}
