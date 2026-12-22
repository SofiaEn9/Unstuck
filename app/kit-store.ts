"use client";
import { useSyncExternalStore } from "react";
import { tools } from "./toolkit-data";

export const checklist=["Write tomorrow’s top priority","Close unused tabs","Take a comfortable breath"];
type Kit={saved:number[];checked:number[]};
const empty:Kit={saved:[],checked:[]};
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
  return {saved:valid(data.saved,tools.length),checked:valid(data.checked,checklist.length)};
 }catch{return empty;}
}
export function useKit(){return parse(useSyncExternalStore(subscribe,snapshot,serverSnapshot));}
export function toggleKit(field:keyof Kit,index:number) {
 try {
  const kit=parse(snapshot());
  kit[field]=kit[field].includes(index)?kit[field].filter(n=>n!==index):[...kit[field],index];
  localStorage.setItem(key,JSON.stringify(kit));
  window.dispatchEvent(new Event(eventName));
 }catch{ /* Storage may be disabled in the browser. */ }
}
