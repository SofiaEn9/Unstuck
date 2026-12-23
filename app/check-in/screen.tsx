"use client";
import { useState } from "react";
import { CheckInPanel } from "../check-in-panel";
import { Icon } from "../icons";
import Link from "next/link";
import { useTools } from "../toolkit-context";

export function CheckInScreen() {
 const resetTool=useTools().find(tool=>tool.id==="reset");
 const [readout,setReadout]=useState("Not selected yet");
 const [observed,setObserved]=useState<string[]>([]);
 function update(value:string){setReadout(value);if(value!=="Not selected yet")setObserved(p=>[...p,value]);}
 return <main className="site-width inner-page">
  <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Daily Mood Check-In</div>
   <h1>How is your energy landing today?</h1><p>Take a quiet ninety-second read on your headspace and pace. Find a clear tool matched to how you feel right now.</p>
  </section>
  <div className="home-workspace"><CheckInPanel mode="headspace" onReadout={update}/>
   <div className="readout-column">
    <section className="surface readout-panel"><div className="panel-heading"><h2><span className="lime-dot"/> Today’s Readout</h2><span className="mono">Live</span></div>
     <div className="readout-value"><small>Current headspace</small><strong>{readout}</strong><span className="brand-orb readout-mark" aria-hidden="true"/></div>
    </section>
    <section className="surface readout-panel"><h2>Session Pulse</h2><p className="muted">{observed.length?observed.length+" check-in selections this session.":"Your selections will appear here during this session."}</p>
     {observed.length>0&&<ul className="pulse-list">{observed.slice(-5).map((v,i)=><li key={i}><span className="lime-dot"/>{v}</li>)}</ul>}
    </section>
   </div>
  </div>
  <section className="library-section"><h2>Gentle resets for right now</h2><p className="section-lead">Start directly with a quiet micro-practice.</p>
   <div className="two-cards">{resetTool&&<Link className="surface mini-card" href={"/toolkit/"+resetTool.slug}><span className="round-icon"><Icon name="reset"/></span><h3>{resetTool.title}</h3><p>{resetTool.description}</p></Link>}
    <Link className="surface mini-card" href="/quick-reset"><span className="round-icon"><Icon name="clock"/></span><h3>Quick Reset Timer</h3><p>Take a two-minute pause with an optional gentle sound.</p></Link></div>
  </section>
 </main>;
}
