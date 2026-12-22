"use client";
import { useSyncExternalStore } from "react";
import { tools } from "./toolkit-data";

export const checklist=["Write tomorrow’s top priority","Close unused tabs","Take a comfortable breath"];
type Kit={saved:number[];checked:number[];scripts:number[];intention:string};
const empty:Kit={saved:[],checked:[],scripts:[],intention:""};
const key="unstuck-kit";
const eventName="unstuck-kit-change";
function subscribe(callback:()=>void) {
 window.addEventListener("storage",callback);
 window.addEventListener(eventName,callback);
 return ()=>{window.removeEventListener("storage",callback);window.removeEventListener(eventName,callback);};
}
function snapshot(){try{return localStorage.getItem(key)||"{}";}catch{return "{}";}}
function serverSnapshot(){return "{}";}
function parse(raw:string):Kit {
 try {
  const data=JSON.parse(raw);
  const valid=(value:unknown,max:number):number[]=>Array.isArray(value)?[...new Set(value.filter((n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<max))]:[];
  return {saved:valid(data.saved,tools.length),checked:valid(data.checked,checklist.length),scripts:valid(data.scripts,tools.length),intention:typeof data.intention==="string"?data.intention.slice(0,200):""};
 }catch{return empty;}
}
export function useKit(){return parse(useSyncExternalStore(subscribe,snapshot,serverSnapshot));}
function announce(message:string){window.dispatchEvent(new CustomEvent("unstuck-feedback",{detail:message}));}
export function toggleKit(field:"saved"|"checked"|"scripts",index:number) {
 try {
  const kit=parse(snapshot());
  const removing=kit[field].includes(index);
  kit[field]=removing?kit[field].filter(n=>n!==index):[...kit[field],index];
  localStorage.setItem(key,JSON.stringify(kit));
  window.dispatchEvent(new Event(eventName));
  if(field!=="checked")announce(`${tools[index].title} ${field==="scripts"?"phrase ":""}${removing?"removed from":"saved to"} your kit.`);
  return true;
 }catch{if(field!=="checked")announce("Couldn’t update your kit. Check browser storage settings.");return false;}
}
export function saveIntention(intention:string) {
 try {
  const kit=parse(snapshot());
  kit.intention=intention.trim().slice(0,200);
  localStorage.setItem(key,JSON.stringify(kit));
  window.dispatchEvent(new Event(eventName));
  return true;
 }catch{ return false; }
}
