"use client";
import { useSyncExternalStore } from "react";
import { localDate } from "./progress/progress-model";
import type { Tool } from "./toolkit-data";
import { useTools } from "./toolkit-context";
import { addSavedItems, removeSavedItem } from "./kit-actions";

export const checklist=["Write down any loose ends","Close unused tabs","Take a comfortable breath"];
export type SavedItem={toolkitId:string;kind:"toolkit"|"phrase"};
type SavedField="saved"|"scripts";
const kinds:Record<SavedField,SavedItem["kind"]>={saved:"toolkit",scripts:"phrase"};
// The day plan belongs to `day`. `tomorrow` is a note for the next plan, and
// `planned` is the suggestion carried over from the last one.
type DayPlan={intention:string;done:boolean;tomorrow:string;planned:string};
type Kit=DayPlan&{saved:number[];checked:number[];scripts:number[];day:string};
const empty:Kit={saved:[],checked:[],scripts:[],day:"",intention:"",done:false,tomorrow:"",planned:""};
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
// Saved items from the user's account, or null while the kit is browser-only.
let account:SavedItem[]|null=null;
// The latest change to each item, so a late failure cannot undo a newer choice.
const changes=new Map<string,number>();
const itemKey=(item:SavedItem)=>item.kind+":"+item.toolkitId;
function changed(){window.dispatchEvent(new Event(eventName));}
function accountSnapshot(){return account?JSON.stringify(account):"";}
function noAccount(){return "";}
function withAccount(kit:Kit,items:SavedItem[]|null,tools:Tool[]):Kit {
 if(!items)return kit;
 const merge=(field:SavedField)=>[...new Set([...items.filter(item=>item.kind===kinds[field]).map(item=>tools.findIndex(t=>t.id===item.toolkitId)).filter(i=>i>=0),...kit[field]])];
 return {...kit,saved:merge("saved"),scripts:merge("scripts")};
}
function serverSnapshot(){return "{}";}
function parse(raw:string,tools:Tool[]):Kit {
 try {
  const data=JSON.parse(raw);
  const valid=(value:unknown,max:number):number[]=>Array.isArray(value)?[...new Set(value.filter((n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<max))]:[];
  const text=(value:unknown)=>typeof value==="string"?value.slice(0,200):"";
  const toolIndices=(value:unknown):number[]=>Array.isArray(value)?[...new Set(value.map((v:unknown)=>{
   const id=typeof v==="number"?legacyIds[v]:v;
   return tools.findIndex(t=>t.id===id);
  }).filter((i:number)=>i>=0))]:[];
  return {saved:toolIndices(data.saved),checked:valid(data.checked,checklist.length),scripts:toolIndices(data.scripts),day:text(data.day),intention:text(data.intention),done:data.done===true,tomorrow:text(data.tomorrow),planned:text(data.planned)};
 }catch{return empty;}
}
// Starts a new plan when the day changes, keeping what is still open as a suggestion.
function forToday(kit:Kit):Kit {
 const day=localDate();
 if(kit.day===day)return kit;
 return {...kit,day,checked:[],intention:"",done:false,tomorrow:"",planned:kit.tomorrow||(kit.done?"":kit.intention||kit.planned)};
}
export function useKit(){
 const tools=useTools();
 const kit=forToday(parse(useSyncExternalStore(subscribe,snapshot,serverSnapshot),tools));
 const items=useSyncExternalStore(subscribe,accountSnapshot,noAccount);
 return withAccount(kit,items?JSON.parse(items):null,tools);
}
export function useKitInAccount(){return useSyncExternalStore(subscribe,accountSnapshot,noAccount)!=="";}
function announce(message:string){window.dispatchEvent(new CustomEvent("unstuck-feedback",{detail:message}));}
function persist(kit:Kit,tools:Tool[]){
 localStorage.setItem(key,JSON.stringify({...kit,saved:kit.saved.map(i=>tools[i].id),scripts:kit.scripts.map(i=>tools[i].id)}));
}
function browserItems(kit:Kit,tools:Tool[]):SavedItem[] {
 return (["saved","scripts"] as const).flatMap(field=>kit[field].map(i=>({toolkitId:tools[i].id,kind:kinds[field]})));
}
function removeFromBrowser(items:SavedItem[],tools:Tool[]) {
 const kit=parse(snapshot(),tools);
 const keep=(field:SavedField)=>kit[field].filter(i=>!items.some(item=>item.kind===kinds[field]&&item.toolkitId===tools[i].id));
 persist({...kit,saved:keep("saved"),scripts:keep("scripts")},tools);
}
// Moves items saved before login into the account, so they are not left behind
// for the next person who uses this browser.
export async function connectAccountKit(items:SavedItem[]|null,tools:Tool[]) {
 account=items;
 changed();
 if(!items)return;
 const waiting=browserItems(parse(snapshot(),tools),tools);
 if(!waiting.length)return;
 let ok=false;
 try{ok=(await addSavedItems(waiting)).ok;}catch{}
 if(!ok||!account)return;
 // Skip anything the user removed while the move was under way.
 const current=browserItems(parse(snapshot(),tools),tools).map(itemKey);
 const moved=waiting.filter(item=>current.includes(itemKey(item)));
 const known=account.map(itemKey);
 account=[...account,...moved.filter(item=>!known.includes(itemKey(item)))];
 try{removeFromBrowser(moved,tools);}catch{}
 changed();
}
function toggleInAccount(field:SavedField,index:number,tools:Tool[]) {
 const item:SavedItem={toolkitId:tools[index].id,kind:kinds[field]};
 const id=itemKey(item);
 const change=(changes.get(id)??0)+1;
 changes.set(id,change);
 const set=(saved:boolean)=>{
  if(!account)return;
  account=[...account.filter(other=>itemKey(other)!==id),...(saved?[item]:[])];
  changed();
 };
 const removing=withAccount(parse(snapshot(),tools),account,tools)[field].includes(index);
 if(removing)try{removeFromBrowser([item],tools);}catch{}
 set(!removing);
 const name=`${tools[index].title} ${field==="scripts"?"phrase ":""}`;
 announce(`${name}${removing?"removed from":"added to"} your saved items.`);
 void (async()=>{
  let ok=false;
  try{ok=(await(removing?removeSavedItem(item):addSavedItems([item]))).ok;}catch{}
  if(ok||changes.get(id)!==change)return;
  set(removing);
  window.dispatchEvent(new CustomEvent("unstuck-problem",{detail:`Couldn’t ${removing?"remove":"save"} ${tools[index].title}. Please try again.`}));
 })();
 return true;
}
export function toggleKit(field:"saved"|"checked"|"scripts",index:number,tools:Tool[]) {
 if(account&&field!=="checked")return toggleInAccount(field,index,tools);
 try {
  const kit=forToday(parse(snapshot(),tools));
  const removing=kit[field].includes(index);
  kit[field]=removing?kit[field].filter(n=>n!==index):[...kit[field],index];
  persist(kit,tools);
  window.dispatchEvent(new Event(eventName));
  if(field!=="checked")announce(`${tools[index].title} ${field==="scripts"?"phrase ":""}${removing?"removed from":"added to"} your saved items.`);
  return true;
 }catch{if(field!=="checked")announce("Couldn’t update your saved items. Check browser storage settings.");return false;}
}
export function saveDay(change:Partial<DayPlan>,tools:Tool[]) {
 try {
  persist({...forToday(parse(snapshot(),tools)),...change},tools);
  window.dispatchEvent(new Event(eventName));
  return true;
 }catch{ return false; }
}
