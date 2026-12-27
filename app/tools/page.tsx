import type { Metadata } from "next";
import { FocusStudio } from "../focus-studio";
import { ToolDirectory } from "../tool-directory";

export const metadata:Metadata={title:"Workday Tools and Guided Exercises | Unstuck",description:"Explore practical workday tools for communication, planning, focus and wellbeing, with ready-to-use phrases and short guided exercises."};

export default function ToolsPage(){
 return <main className="site-width inner-page tools-page">
  <section className="center-hero compact-hero">
   <div className="eyebrow-pill"><span className="lime-dot"/>Practical library</div>
   <h1>Explore the tools.</h1>
   <p>Choose a situation to find practical tips, ready-to-use phrases and a short guided exercise.</p>
  </section>
  <FocusStudio embedded/>
  <ToolDirectory/>
 </main>;
}
