import Link from "next/link";
import { tools } from "./toolkit-data";
import { Icon } from "./icons";
import { CheckInPanel } from "./check-in-panel";
import { KitPanel } from "./kit-panel";

export default function Home() {
 const library=[
  {title:"The Two-Minute Reset",category:"Pausing & resetting",time:"2 min",description:"Take a short grounding pause between tasks to clear mental noise and settle your focus.",href:"/toolkit/pause-and-reset",special:"breath"},
  {title:"The Feedback Reflection",category:"Receiving feedback",time:"5 min",description:"Separate tone from signal and turn a piece of feedback into one clear next step.",href:"/toolkit/receiving-feedback"},
  {title:"The Meeting Brief",category:"Preparing for meetings",time:"5 min",description:"Set one clear outcome and prepare the two questions that move the room forward.",href:"/toolkit/preparing-for-meetings"},
  {title:"Difficult Conversation Prep",category:"Conversations",time:"7 min",description:"Frame a candid opener with shared intent, clear observation, and a calm ask.",href:"/toolkit/difficult-conversations",special:"conversation"},
  {title:"The Stress De-escalator",category:"Managing stress",time:"5 min",description:"Sort urgent noise from what you can influence when everything feels loud at once.",href:"/toolkit/managing-stress"},
  {title:"Focus Timer",category:"Focused work",time:"25 min",description:"Pair a quiet countdown with an optional ambient sound for one block of work.",href:"/focus"}
 ];
 return <main className="site-width home-page">
  <section className="center-hero">
   <div className="eyebrow-pill"><span className="lime-dot"/>Calm workday navigation</div>
   <h1>Whatever your workday brings, find a practical tool to help you navigate it.</h1>
   <p>Answer three quick questions to get a grounded activity, script, or breathing reset tailored to the moment in front of you.</p>
   <div className="topic-pills">{tools.map(t=><Link className="topic-pill" key={t.id} href={"/toolkit/"+t.slug}><Icon name={t.id}/>{t.title}</Link>)}</div>
  </section>
  <div className="home-workspace"><CheckInPanel/><KitPanel/></div>
  <section className="library-section" id="tools">
   <div className="eyebrow-pill"><span className="lime-dot"/>Practical library</div>
   <h2>Explore the toolkit</h2>
   <p className="section-lead">Practical support for the moments that shape a workday. Select any tool to explore it.</p>
   <div className="library-grid">{library.map((item,i)=><Link href={item.href} className="surface library-card" key={item.title}>
    <div className="library-card-top"><div><h3>{item.title}</h3><p className="mono">{item.category} · {item.time}</p></div><span className="lime-arrow"><Icon name="arrow"/></span></div>
    <p>{item.description}</p>
    {item.special==="breath"&&<div className="card-strip"><span className="mono">Gentle breathing</span><span className="wave-bars" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></span></div>}
    {item.special==="conversation"&&<div className="card-strip"><span>Shared intent</span><span>Observation</span><span>Calm ask</span></div>}
    <span className="sr-only">Explore toolkit {i+1}</span>
   </Link>)}</div>
  </section>
 </main>;
}
