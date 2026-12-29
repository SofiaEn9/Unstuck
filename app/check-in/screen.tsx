"use client";
import { CheckInPanel } from "../check-in-panel";
import { Icon } from "../icons";
import type { ReactNode } from "react";
import Link from "next/link";
import { useTools } from "../toolkit-context";

export function CheckInScreen({showHelper,children}:{showHelper:boolean;children?:ReactNode}) {
 const resetTool=useTools().find(tool=>tool.id==="reset");
 return <main className="site-width inner-page">
  <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Mood Check-In</div>
   <h1>How is your energy landing today?</h1><p>Take a quiet ninety-second read on your headspace and pace. Find a clear tool matched to how you feel right now.</p>
  </section>
  <div className="check-in-column"><CheckInPanel showHelper={showHelper}/></div>
  <section className="library-section"><h2>Gentle resets for right now</h2><p className="section-lead">Start directly with a quiet micro-practice.</p>
   <div className="two-cards">{resetTool&&<Link className="surface mini-card" href={"/toolkit/"+resetTool.slug}><span className="round-icon"><Icon name="reset"/></span><h3>{resetTool.title}</h3><p>{resetTool.description}</p></Link>}
    <Link className="surface mini-card" href="/quick-reset"><span className="round-icon"><Icon name="clock"/></span><h3>Quick Reset Timer</h3><p>Take a short pause with a breathing guide and an optional gentle sound.</p></Link></div>
  </section>
  {children}
 </main>;
}
