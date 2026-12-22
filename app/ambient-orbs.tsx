"use client";
import { usePathname } from "next/navigation";

function getMode(path:string) {
 if(path==="/check-in")return "check-in";
 if(path==="/focus")return "focus";
 if(path==="/quick-reset")return "reset";
 if(path==="/my-kit"||path==="/daily-rhythm")return "routine";
 if(path.startsWith("/toolkit/"))return "toolkit";
 return "home";
}
export function AmbientOrbs() {
 const mode=getMode(usePathname());
 return <div className="ambient-orbs" data-mode={mode} aria-hidden="true">
  <span className="ambient-orb ambient-orb--one"/>
  <span className="ambient-orb ambient-orb--two"/>
  <span className="ambient-orb ambient-orb--three"/>
 </div>;
}