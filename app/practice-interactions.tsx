"use client";
import { useState } from "react";
import { saveIntention, toggleKit, useKit } from "./kit-store";
import { SavedLink } from "./tool-card";
import { useTools } from "./toolkit-context";
import { PracticeLog } from "./progress/practice-log";

export function ScriptActions({script,index,showSavedLink=true}:{script:string;index:number;showSavedLink?:boolean}) {
 const tools=useTools();
 const {scripts}=useKit();
 const [status,setStatus]=useState("");
 async function copy() {
  try {
   await navigator.clipboard.writeText(script.replace(/^[“"]|[”"]$/g,""));
   setStatus("Phrase copied.");
  }catch{setStatus("Copy isn’t available here. Select the phrase to copy it.");}
 }
 return <div className="script-actions">
  <button className="action-secondary" onClick={copy}>Copy phrase</button>
  <button className="action-secondary" aria-pressed={scripts.includes(index)} onClick={()=>toggleKit("scripts",index,tools)}>{scripts.includes(index)?"Remove saved phrase":"Save phrase"}</button>
  {showSavedLink&&scripts.includes(index)&&<SavedLink className="text-button"/>}
  <span role="status" className="muted">{status}</span>
 </div>;
}

export function ScenarioPractice({scenario,alternative,before,script,index}:{scenario:string;alternative:string;before:string;script:string;index:number}) {
 const [choice,setChoice]=useState(0);
 return <section className="surface content-panel">
  <div className="eyebrow-pill"><span className="lime-dot"/>In practice</div><h2>Explore a situation</h2>
  <div className="scenario-switch" role="group" aria-label="Choose a situation">
   {[0,1].map(i=><button key={i} className={"chip"+(choice===i?" selected":"")} aria-pressed={choice===i} onClick={()=>setChoice(i)}>Scenario {i+1}</button>)}
  </div>
  <p>{choice===0?scenario:alternative}</p>
  <div className="comparison"><div><h3>Before</h3><p>{before}</p></div><div><h3>Try this</h3><blockquote className="tool-script">{script}</blockquote></div></div>
  <ScriptActions script={script} index={index}/>
 </section>;
}

export function GuidedPractice({toolkitId,steps,reflection}:{toolkitId:string;steps:string[];reflection:string}) {
 const [done,setDone]=useState<number[]>([]);
 const [note,setNote]=useState("");
 function clear(){setDone([]);setNote("");}
 return <div className="guided-practice">
  <fieldset><legend className="sr-only">Mark each exercise step complete</legend>
   {steps.map((s,i)=><label key={s}><input type="checkbox" checked={done.includes(i)} onChange={()=>setDone(prev=>prev.includes(i)?prev.filter(n=>n!==i):[...prev,i])}/><span>{s}</span></label>)}
  </fieldset>
  <p className="mono" aria-live="polite">{done.length} of {steps.length} steps complete</p>
  <label className="reflection-label" htmlFor="reflection">Reflect on the exercise</label>
  <p id="reflection-prompt">{reflection}</p>
  <textarea id="reflection" aria-describedby="reflection-prompt" value={note} onChange={e=>setNote(e.target.value)} placeholder="Write a private note for this session" rows={3}/>
  {(done.length>0||note)&&<button className="text-button" onClick={clear}>Reset exercise</button>}
  <PracticeLog toolkitId={toolkitId} kind="exercise" onRestart={clear}/>
 </div>;
}

export function DailyIntention() {
 const tools=useTools();
 const {intention}=useKit();
 const [draft,setDraft]=useState<string|null>(null);
 const [status,setStatus]=useState("");
 return <section className="surface content-panel intention-panel">
  <div className="eyebrow-pill"><span className="lime-dot"/>Daily intention</div>
  <h2>What matters today?</h2><p>Choose one realistic priority to guide your day.</p>
  <form onSubmit={e=>{e.preventDefault();const saved=saveIntention(draft??intention,tools);if(saved)setDraft(null);setStatus(saved?"Intention updated.":"Couldn’t save your intention. Check browser storage settings.");}}>
   <label htmlFor="intention">My intention</label>
   <input id="intention" maxLength={200} value={draft??intention} onChange={e=>{setDraft(e.target.value);setStatus("");}} placeholder="For example, finish the project brief"/>
   <div className="panel-actions"><button className="action-primary" type="submit">Save intention</button>
    {intention&&<button className="action-secondary" type="button" onClick={()=>{const saved=saveIntention("",tools);if(saved)setDraft(null);setStatus(saved?"Intention cleared.":"Couldn’t clear your intention. Check browser storage settings.");}}>Clear</button>}</div>
   <p role="status" className="muted">{status}</p>
  </form>
 </section>;
}
