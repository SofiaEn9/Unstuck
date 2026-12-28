"use client";
import Link from "next/link";
import { checklist, toggleKit, useKit } from "./kit-store";
import { useTools } from "./toolkit-context";
import { Icon } from "./icons";
import { SavedLink } from "./tool-card";
import { ScriptActions } from "./practice-interactions";

export function KitPanel({standalone=false}:{standalone?:boolean}) {
 const tools=useTools();
 const {saved,checked,scripts}=useKit();
 return <aside className="surface saved-panel" id="my-kit">
  <div className="panel-heading"><div><h2>My saved kit</h2><p className="muted">Your go-to workday anchors</p></div>{!standalone&&<span className="round-icon"><Icon name="compass"/></span>}</div>
  {saved.length ? <ul className="saved-tools">{saved.map(i=><li key={i}><Link href={"/toolkit/"+tools[i].slug}><span className="lime-dot"/>{tools[i].activity}</Link><span className="mono">{tools[i].minutes} min</span></li>)}</ul> : <p className="empty-kit">Save a toolkit from its page to keep it here.</p>}
  {scripts.length>0&&<section className="saved-phrases"><h3>Saved phrases</h3>{scripts.map(i=><article key={i}><Link href={"/toolkit/"+tools[i].slug}>{tools[i].title}</Link><p>{tools[i].script}</p><ScriptActions script={tools[i].script} index={i}/></article>)}</section>}
  {!standalone&&<section className="checklist" id="rhythm"><h3>Daily closing checklist</h3>
   <ul>{checklist.map((c,i)=><li key={c}><label><input type="checkbox" checked={checked.includes(i)} onChange={()=>toggleKit("checked",i,tools)}/><span>{c}</span></label></li>)}</ul>
  </section>}
 </aside>;
}
export function SaveToolButton({index}:{index:number}) {
 const tools=useTools();
 const {saved}=useKit();
 return <><button className="action-secondary" aria-pressed={saved.includes(index)} onClick={()=>toggleKit("saved",index,tools)}>{saved.includes(index)?"Remove from saved":"Save this toolkit"}</button>{saved.includes(index)&&<SavedLink className="text-button"/>}</>;
}
export function RhythmChecklist() {
 const tools=useTools();
 const {checked}=useKit();
 return <section className="surface rhythm-page-panel checklist"><h2>Daily closing checklist</h2><p className="muted">Check off each step as you wind down.</p><ul>{checklist.map((c,i)=><li key={c}><label><input type="checkbox" checked={checked.includes(i)} onChange={()=>toggleKit("checked",i,tools)}/><span>{c}</span></label></li>)}</ul></section>;
}
