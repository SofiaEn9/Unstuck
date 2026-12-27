import type { Metadata } from "next";
import { RhythmChecklist } from "../kit-panel";
import { DailyIntention } from "../practice-interactions";
export const metadata:Metadata={title:"Daily Workday Planner | Unstuck",description:"Shape your workday with a daily intention and a simple checklist. Use Unstuck’s Daily Rhythm to plan a clear next step."};
export default function Page(){return <main className="site-width inner-page">
 <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Rhythm</div><h1>Shape your workday.</h1><p>Set an intention and close your day with a clear next step.</p></section>
 <div className="narrow-content rhythm-stack"><DailyIntention/><RhythmChecklist/></div>
 </main>;}
