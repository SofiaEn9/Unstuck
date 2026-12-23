"use client";
import { useState } from "react";
import Link from "next/link";
import type { Tool } from "./toolkit-data";
import { useTools } from "./toolkit-context";
import { Icon } from "./icons";
import { toolIcon } from "./toolkit-model";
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
  {!visible.length&&<p className="muted">No matching tools. Try another search or category.</p>}
  <div className="tool-directory">{visible.map(t=><Link key={t.slug} href={"/toolkit/"+t.slug} className="surface directory-card">
   <span className="round-icon"><Icon name={toolIcon(t)}/></span>
   <h3>{t.title}</h3><p>{t.description}</p>
   <span className="directory-meta"><span className="mono">{t.minutes} min</span><span>Explore toolkit <Icon name="arrow"/></span></span>
  </Link>)}</div>
 </section>;
}
