"use client";
import Link from "next/link";
import { startCheckInWith } from "./check-in-start";
import { headspaces } from "./headspaces";
import { Icon } from "./icons";

// A shortcut into the check-in, which opens with this first answer filled in.
export function FeelingPicker() {
 return <section className="feeling-picker" aria-labelledby="feeling-heading">
  <h2 id="feeling-heading">How are you feeling right now?</h2>
  <ul>{headspaces.map((item,i)=><li key={item.key}><Link href="/check-in" className="surface feeling" onNavigate={()=>startCheckInWith(i)}>
   <span className="round-icon"><Icon name={item.icon}/></span>{item.label}</Link></li>)}</ul>
  <p className="check-in-skip">Know what you need? <Link href="/tools">Explore all tools</Link></p>
 </section>;
}
