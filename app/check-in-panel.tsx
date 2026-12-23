"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useTools } from "./toolkit-context";
import { Icon, type IconName } from "./icons";
import { toggleKit, useKit } from "./kit-store";
import { recommendTool } from "./recommendation";
import { toolIcon } from "./toolkit-model";

const headspaces=[
 {label:"Steady & Clear",hint:"Open and ready to move",icon:"compass"},
 {label:"Scattered & Pulled",hint:"Too many tabs open at once",icon:"stress"},
 {label:"Tense & Guarded",hint:"Carrying frustration from a call",icon:"conversation"},
 {label:"Low & Drained",hint:"Running low, needing gentle pace",icon:"reset"},
 {label:"Restless & Stuck",hint:"Wanting to start, unsure where to begin",icon:"meeting"}
] as const;
type CheckInProps = {mode?:"situation"|"headspace";onReadout?:(value:string)=>void};
export function CheckInPanel(props: CheckInProps) {
 const tools=useTools();
 return tools.length ? <CheckInWithTools {...props}/> : <section className="surface check-panel"><h2>No toolkits available</h2><p className="muted">Check back when new toolkits are added.</p></section>;
}
function CheckInWithTools({mode="situation",onReadout}:CheckInProps) {
 const tools=useTools();
 const [step,setStep]=useState(0);
 const [situation,setSituation]=useState<number|null>(null);
 const [head,setHead]=useState<number|null>(null);
 const [time,setTime]=useState<number|null>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 const previousStep=useRef(0);
 const stepLabel=useId();
 useEffect(()=>{
  if(previousStep.current!==step){heading.current?.focus();previousStep.current=step;}
 },[step]);
 const {saved}=useKit();
 const first=mode==="headspace"?"head":"situation";
 const kind=step===0?first:step===1?(first==="head"?"situation":"head"):"time";
 const title=kind==="head"?"What best describes your current headspace?":kind==="situation"?"What is in front of you right now?":"How much time do you have?";
 const options=kind==="head"?headspaces.map(h=>({label:h.label,hint:h.hint,icon:h.icon})):kind==="situation"?tools.map(t=>({label:t.title,hint:"",icon:toolIcon(t)})):[2,5,10].map(n=>({label:n+" minutes",hint:"",icon:"clock" as IconName}));
 function choose(i:number) {
  if(kind==="head"){setHead(i);onReadout?.(headspaces[i].label);}
  else if(kind==="situation")setSituation(i);
  else setTime(i);
  setStep(s=>s+1);
 }
 function restart(){setStep(0);setSituation(null);setHead(null);setTime(null);onReadout?.("Not selected yet");}
 const minutes=[2,5,10][time??0];
 const {result,selected,index:toolIndex}=recommendTool(tools,situation??2,head??0,minutes);
 return <section className="surface check-panel">
  {step<3?<><div id={stepLabel} className="step-label mono">Step {step+1} of 3 <span className="step-dots" aria-hidden="true">{[0,1,2].map(i=><i key={i} className={i<=step?"on":""}/>)}</span></div>
   <h2 ref={heading} tabIndex={-1} aria-describedby={stepLabel}>{title}</h2><p className="question-hint">{kind==="head"?"Pick the state closest to how things feel in this moment.":kind==="situation"?"Choose the moment that best matches what you are navigating.":"Choose a time window that feels manageable."}</p>
   <div className="choice-grid">{options.map((o,i)=><button className="choice" key={o.label} onClick={()=>choose(i)}>
    <span className="round-icon" aria-hidden="true"><Icon name={o.icon}/></span><span><strong>{o.label}</strong>{o.hint&&<small>{o.hint}</small>}</span><Icon name="arrow" className="choice-arrow"/>
   </button>)}</div>
   <div className="panel-bottom"><span>{step===0?"Select an option to begin":"Your answers stay in this session"}</span>{step>0&&<button className="text-button" onClick={()=>setStep(s=>s-1)}>Back</button>}</div>
  </>:<><div className="step-label mono">Your recommendation</div><h2 ref={heading} tabIndex={-1} aria-describedby={stepLabel}> {result.activity}</h2>
   <p className="question-hint">{result.description}</p>
   <p id={stepLabel} className="muted recommendation-reason">For {selected.title.toLowerCase()} · {headspaces[head??0].label} · {minutes} min available.
    {result.id!==selected.id?" This related activity fits your headspace and time.":""}</p>
   {result.minutes>minutes&&<p className="muted">Use your {minutes} minutes for the first step.</p>}
   <ol className="result-steps">{(result.minutes>minutes?result.steps.slice(0,1):result.steps).map(s=><li key={s}>{s}</li>)}</ol>
   <div className="panel-actions"><Link className="action-primary" href={"/toolkit/"+result.slug}>Open toolkit</Link><button className="action-secondary" aria-pressed={saved.includes(toolIndex)} onClick={()=>{
    toggleKit("saved",toolIndex,tools);
   }}>{saved.includes(toolIndex)?"Remove from kit":"Save to kit"}</button><button className="text-button" onClick={restart}>Start over</button></div>
   {result.id!==selected.id&&<Link className="text-button alternative-link" href={"/toolkit/"+selected.slug}>Open {selected.title.toLowerCase()} instead</Link>}
  </>}
 </section>;
}
