"use client";
import { useSyncExternalStore } from "react";
import type { Tool } from "./toolkit-data";
import { useTools } from "./toolkit-context";

export const checklist=["Write tomorrow’s top priority","Close unused tabs","Take a comfortable breath"];
type Kit={saved:number[];checked:number[];scripts:number[];intention:string};
const empty:Kit={saved:[],checked:[],scripts:[],intention:""};
const key="unstuck-kit";
const eventName="unstuck-kit-change";
// Older browser storage used the original array positions.
const legacyIds=["feedback","meeting","reset","stress","conversation","boundary","priority","help","confidence","recovery"];
function subscribe(callback:()=>void) {
 window.addEventListener("storage",callback);
 window.addEventListener(eventName,callback);
 return ()=>{window.removeEventListener("storage",callback);window.removeEventListener(eventName,callback);};
}
function snapshot(){try{return localStorage.getItem(key)||"{}";}catch{return "{}";}}
function serverSnapshot(){return "{}";}
function parse(raw:string,tools:Tool[]):Kit {
 try {
  const data=JSON.parse(raw);
  const valid=(value:unknown,max:number):number[]=>Array.isArray(value)?[...new Set(value.filter((n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<max))]:[];
  const toolIndices=(value:unknown):number[]=>Array.isArray(value)?[...new Set(value.map((v:unknown)=>{
   const id=typeof v==="number"?legacyIds[v]:v;
   return tools.findIndex(t=>t.id===id);
  }).filter((i:number)=>i>=0))]:[];
  return {saved:toolIndices(data.saved),checked:valid(data.checked,checklist.length),scripts:toolIndices(data.scripts),intention:typeof data.intention==="string"?data.intention.slice(0,200):""};
 }catch{return empty;}
}
export function useKit(){const tools=useTools();return parse(useSyncExternalStore(subscribe,snapshot,serverSnapshot),tools);}
function announce(message:string){window.dispatchEvent(new CustomEvent("unstuck-feedback",{detail:message}));}
function persist(kit:Kit,tools:Tool[]){
 localStorage.setItem(key,JSON.stringify({...kit,saved:kit.saved.map(i=>tools[i].id),scripts:kit.scripts.map(i=>tools[i].id)}));
}
export function toggleKit(field:"saved"|"checked"|"scripts",index:number,tools:Tool[]) {
 try {
  const kit=parse(snapshot(),tools);
  const removing=kit[field].includes(index);
  kit[field]=removing?kit[field].filter(n=>n!==index):[...kit[field],index];
  persist(kit,tools);
  window.dispatchEvent(new Event(eventName));
  if(field!=="checked")announce(`${tools[index].title} ${field==="scripts"?"phrase ":""}${removing?"removed from":"saved to"} your kit.`);
  return true;
 }catch{if(field!=="checked")announce("Couldn’t update your kit. Check browser storage settings.");return false;}
}
export function saveIntention(intention:string,tools:Tool[]) {
 try {
  const kit=parse(snapshot(),tools);
  kit.intention=intention.trim().slice(0,200);
  persist(kit,tools);
  window.dispatchEvent(new Event(eventName));
  return true;
 }catch{ return false; }
}
