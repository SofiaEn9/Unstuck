"use client";
import { toggleKit, useKit } from "./kit-store";
import { useTools } from "./toolkit-context";
import { SavedLink } from "./tool-card";

export function SaveToolButton({index}:{index:number}) {
 const tools=useTools();
 const {saved}=useKit();
 return <><button className="action-secondary" aria-pressed={saved.includes(index)} onClick={()=>toggleKit("saved",index,tools)}>{saved.includes(index)?"Remove from saved":"Save this toolkit"}</button>{saved.includes(index)&&<SavedLink className="text-button"/>}</>;
}
