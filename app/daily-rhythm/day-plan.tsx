"use client";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Icon, type IconName } from "../icons";
import { checklist, saveDay, toggleKit, useKit } from "../kit-store";
import { useTools } from "../toolkit-context";
import { UntangleList } from "../helper/untangle-list";

type Part="morning"|"midday"|"close";
const never=()=>()=>{};
function partOfDay():Part{const hour=new Date().getHours();return hour<12?"morning":hour<16?"midday":"close";}
const problem="Couldn’t save this. Check your browser storage settings.";

export function DayPlan({showHelper}:{showHelper:boolean}) {
 const tools=useTools();
 const {intention,planned,done,tomorrow,checked}=useKit();
 // The server does not know the user's time, so "Now" appears in the browser.
 const now=useSyncExternalStore(never,partOfDay,()=>null);
 const [status,setStatus]=useState("");
 function save(change:Parameters<typeof saveDay>[0],message:string){
  const ok=saveDay(change,tools);
  setStatus(ok?message:problem);
  return ok;
 }
 const closed=Boolean(tomorrow)&&checked.length===checklist.length;
 return <div className="day-plan">
  <ol>
   <Step now={now==="morning"} icon="sunrise" time="Morning" title="Choose what matters" complete={Boolean(intention)}>
    {intention?<><p className="day-priority">{intention}</p>
     <div className="panel-actions"><button type="button" className="action-secondary" onClick={()=>save({intention:"",planned:intention,done:false},"Choose a new priority.")}>Change priority</button></div></>:<>
     <p>Pick one realistic priority to guide your day.</p>
     {planned&&<div className="day-suggestion"><p><span className="muted">Carried over from last time</span><strong>{planned}</strong></p><button type="button" className="action-secondary" onClick={()=>save({intention:planned,planned:""},"Priority saved for today.")}>Use this</button></div>}
     <NoteForm id="intention" label="My priority today" placeholder="For example, finish the project brief" button="Save priority" onSave={value=>save({intention:value,planned:""},"Priority saved for today.")}/>
    </>}
    {showHelper&&<UntangleList intention={intention} onUse={value=>save({intention:value,planned:"",done:false},"Priority saved for today.")}/>}
   </Step>
   <Step now={now==="midday"} icon="sun" time="Midday" title="Check your course" complete={done}>
    {intention?<label className="day-done"><input type="checkbox" checked={done} onChange={()=>save({done:!done},done?"Priority marked as not done yet.":"Nice work. Priority done.")}/><span>{done?"Priority done. Nice work.":"I’ve finished my priority"}</span></label>:<p>Once you’ve chosen a priority, you can mark it as done here.</p>}
    <p>What would help right now?</p>
    <ul className="day-links">
     <DayLink href="/focus" icon="clock" title="Focus" hint="Start a timer"/>
     <DayLink href="/quick-reset" icon="reset" title="Pause" hint="Take a short break"/>
     <DayLink href="/check-in" icon="compass" title="Feeling stuck" hint="Do a check-in"/>
    </ul>
   </Step>
   <Step now={now==="close"} icon="moon" time="End of day" title="Close your day" complete={closed}>
    {tomorrow?<><p className="muted">First thing next time</p><p className="day-priority">{tomorrow}</p>
     <div className="panel-actions"><button type="button" className="action-secondary" onClick={()=>save({tomorrow:""},"Choose a new first task.")}>Change</button></div></>:<>
     <p>Leave yourself a starting point, so you can stop thinking about work.</p>
     <NoteForm id="tomorrow" label="First thing next time" placeholder="For example, reply to the design feedback" button="Save for next time" onSave={value=>save({tomorrow:value},"Saved. We’ll suggest it next time.")}/>
    </>}
    <div className="checklist"><h3>Wind down</h3>
     <ul>{checklist.map((item,i)=><li key={item}><label><input type="checkbox" checked={checked.includes(i)} onChange={()=>{if(!toggleKit("checked",i,tools))setStatus(problem);}}/><span>{item}</span></label></li>)}</ul>
    </div>
    {closed&&<p className="day-closed">Your day is closed. The rest can wait.</p>}
   </Step>
  </ol>
  <p role="status" className="muted day-status">{status}</p>
  <p className="muted day-note">Your plan starts fresh each day and stays in this browser.</p>
 </div>;
}

function Step({now,icon,time,title,complete,children}:{now:boolean;icon:IconName;time:string;title:string;complete:boolean;children:ReactNode}) {
 return <li className={"day-step"+(now?" is-now":"")+(complete?" is-complete":"")} aria-current={now?"step":undefined}>
  <span className="round-icon day-marker" aria-hidden="true"><Icon name={complete?"check":icon}/></span>
  <section className="surface content-panel">
   <p className="mono day-time">{time}{now&&<span className="day-now">Now</span>}{complete&&<span className="sr-only">Complete</span>}</p>
   <h2>{title}</h2>
   {children}
  </section>
 </li>;
}

function NoteForm({id,label,placeholder,button,onSave}:{id:string;label:string;placeholder:string;button:string;onSave:(value:string)=>boolean}) {
 const [draft,setDraft]=useState("");
 return <form className="day-form" onSubmit={e=>{e.preventDefault();if(draft.trim()&&onSave(draft))setDraft("");}}>
  <label htmlFor={id}>{label}</label>
  <div><input id={id} required maxLength={200} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={placeholder}/><button className="action-primary" type="submit">{button}</button></div>
 </form>;
}

function DayLink({href,icon,title,hint}:{href:string;icon:IconName;title:string;hint:string}) {
 return <li><Link href={href} className="choice"><span className="round-icon" aria-hidden="true"><Icon name={icon}/></span><span><strong>{title}</strong><small>{hint}</small></span></Link></li>;
}
