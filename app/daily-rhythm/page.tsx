import type { Metadata } from "next";
import { RhythmChecklist } from "../kit-panel";
import { DailyIntention } from "../practice-interactions";
export const metadata:Metadata={title:"Daily Rhythm | Unstuck"};
export default function Page(){return <main className="site-width inner-page">
 <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Rhythm</div><h1>Shape your workday.</h1><p>Set an intention and close your day with a clear next step.</p></section>
 <div className="narrow-content rhythm-stack"><DailyIntention/><RhythmChecklist/></div>
 </main>;}
