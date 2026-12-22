"use client";
import { useState } from "react";
import Link from "next/link";
import { tools } from "./toolkit-data";
import { Icon, type IconName } from "./icons";
import { toggleKit, useKit } from "./kit-store";

const headspaces=[
 {label:"Steady & Clear",hint:"Open and ready to move",icon:"compass"},
 {label:"Scattered & Pulled",hint:"Too many tabs open at once",icon:"stress"},
 {label:"Tense & Guarded",hint:"Carrying frustration from a call",icon:"conversation"},
 {label:"Low & Drained",hint:"Running low, needing gentle pace",icon:"reset"},
 {label:"Restless & Stuck",hint:"Wanting to start, unsure where to begin",icon:"meeting"}
] as const;
export function CheckInPanel({mode="situation",onReadout}:{mode?:"situation"|"headspace";onReadout?:(value:string)=>void}) {
 const [step,setStep]=useState(0);
 const [situation,setSituation]=useState<number|null>(null);
 const [head,setHead]=useState<number|null>(null);
 const [time,setTime]=useState<number|null>(null);
 const {saved}=useKit();
 const first=mode==="headspace"?"head":"situation";
 const kind=step===0?first:step===1?(first==="head"?"situation":"head"):"time";
 const title=kind==="head"?"What best describes your current headspace?":kind==="situation"?"What is in front of you right now?":"How much time do you have?";
 const options=kind==="head"?headspaces.map(h=>({label:h.label,hint:h.hint,icon:h.icon})):kind==="situation"?tools.map(t=>({label:t.title,hint:"",icon:t.id})):[2,5,10].map(n=>({label:n+" minutes",hint:"",icon:"clock" as IconName}));
 function choose(i:number) {
  if(kind==="head"){setHead(i);onReadout?.(headspaces[i].label);}
  else if(kind==="situation")setSituation(i);
  else setTime(i);
  setStep(s=>s+1);
 }
 function restart(){setStep(0);setSituation(null);setHead(null);setTime(null);onReadout?.("Not selected yet");}
 const toolIndex=situation??2;
 const result=tools[toolIndex];
 return <section className="surface check-panel" aria-live="polite">
  {step<3?<><div className="step-label mono">Step {step+1} of 3 <span className="step-dots" aria-hidden="true">{[0,1,2].map(i=><i key={i} className={i<=step?"on":""}/>)}</span></div>
   <h2>{title}</h2><p className="question-hint">{kind==="head"?"Pick the state closest to how things feel in this moment.":kind==="situation"?"Choose the moment that best matches what you are navigating.":"Choose a time window that feels manageable."}</p>
   <div className="choice-grid">{options.map((o,i)=><button className="choice" key={o.label} onClick={()=>choose(i)}>
    <Icon name={o.icon}/><span><strong>{o.label}</strong>{o.hint&&<small>{o.hint}</small>}</span><Icon name="arrow" className="choice-arrow"/>
   </button>)}</div>
   <div className="panel-bottom"><span>{step===0?"Select an option to begin":"Your answers stay in this session"}</span>{step>0&&<button className="text-button" onClick={()=>setStep(s=>s-1)}>Back</button>}</div>
  </>:<><div className="step-label mono">Your recommendation</div><h2>{result.activity}</h2><p className="question-hint">{head!==null&&head!==0?"Take this at your own pace. ":""}{time===0&&result.minutes>2?"Start with the first step in your two-minute window.":result.description}</p>
   <ol className="result-steps">{result.steps.map(s=><li key={s}>{s}</li>)}</ol>
   <div className="panel-actions"><Link className="action-primary" href={"/toolkit/"+result.slug}>Open toolkit</Link><button className="action-secondary" onClick={()=>toggleKit("saved",toolIndex)}>{saved.includes(toolIndex)?"Remove from kit":"Save to kit"}</button><button className="text-button" onClick={restart}>Start over</button></div>
  </>}
 </section>;
}
