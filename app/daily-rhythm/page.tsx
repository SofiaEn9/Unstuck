import type { Metadata } from "next";
import { RhythmChecklist } from "../kit-panel";
export const metadata:Metadata={title:"Daily Rhythm | Unstuck"};
export default function Page(){return <main className="site-width inner-page">
 <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Rhythm</div><h1>Close your day gently.</h1><p>A short checklist to help you leave work with a clear next step.</p></section>
 <div className="narrow-content"><RhythmChecklist/></div>
 </main>;}
