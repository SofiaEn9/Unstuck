"use client";
import { useEffect, useState } from "react";

export function LiveAnnouncements(){
 const [message,setMessage]=useState("");
 useEffect(()=>{
  function announce(event:Event){setMessage((event as CustomEvent<string>).detail);}
  window.addEventListener("unstuck-feedback",announce);
  return ()=>window.removeEventListener("unstuck-feedback",announce);
 },[]);
 return <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{message}</div>;
}
