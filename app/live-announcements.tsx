"use client";
import { useEffect, useState } from "react";

export function LiveAnnouncements(){
 const [message,setMessage]=useState("");
 const [problem,setProblem]=useState("");
 useEffect(()=>{
  function announce(event:Event){setMessage((event as CustomEvent<string>).detail);}
  window.addEventListener("unstuck-feedback",announce);
  return ()=>window.removeEventListener("unstuck-feedback",announce);
 },[]);
 useEffect(()=>{
  let timer=0;
  function show(event:Event){
   window.clearTimeout(timer);
   setProblem((event as CustomEvent<string>).detail);
   timer=window.setTimeout(()=>setProblem(""),8000);
  }
  window.addEventListener("unstuck-problem",show);
  return ()=>{window.clearTimeout(timer);window.removeEventListener("unstuck-problem",show);};
 },[]);
 return <><div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{message}</div>
  <div role="alert" className={problem?"problem-message surface":""}>{problem}</div></>;
}
