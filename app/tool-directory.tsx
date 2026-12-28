"use client";
import { useState } from "react";
import type { Tool } from "./toolkit-data";
import { useTools } from "./toolkit-context";
import { Icon } from "./icons";
import { SavedLink, ToolCard } from "./tool-card";
import { searchToolkits } from "./toolkit-search";

const groups=[
 {label:"Communication",ids:["feedback","conversation","boundary","help","confidence"]},
 {label:"Planning & delivery",ids:["meeting","priority","recovery"]},
 {label:"Focus & wellbeing",ids:["reset","stress"]}
] satisfies {label:string;ids:Tool["id"][]}[];

export function ToolDirectory() {
 const tools=useTools();
 const [category,setCategory]=useState("All tools");
 const [query,setQuery]=useState("");
 const group=groups.find(g=>g.label===category);
 const filtered=group?tools.filter(t=>t.category?t.category===group.label:(group.ids as Tool["id"][]).includes(t.id)):tools;
 const visible=searchToolkits(filtered,query);
 return <section className="library-section" aria-labelledby="toolkit-heading">
  <h2 id="toolkit-heading">Workday toolkits</h2>
  <div className="tool-directory-search"><label htmlFor="directory-search">Search toolkits</label><div className="tool-search-input-wrap"><Icon name="search"/><input id="directory-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tools and activities"/></div></div>
  <div className="directory-filters" role="group" aria-label="Filter toolkits by category">
   {["All tools",...groups.map(g=>g.label)].map(label=><button key={label} className={"chip"+(category===label?" selected":"")} aria-pressed={category===label} onClick={()=>setCategory(label)}>{label}</button>)}
  </div>
  <p className="mono" role="status">{visible.length} {visible.length===1?"toolkit":"toolkits"}</p>
  <p className="saved-link-row"><SavedLink/></p>
  {!visible.length&&<p className="muted">No matching tools. Try another search or category.</p>}
  <div className="tool-directory">{visible.map(t=><ToolCard key={t.slug} tool={t}/>)}</div>
 </section>;
}
