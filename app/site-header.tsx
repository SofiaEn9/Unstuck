"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { navigationLinks, progressLink } from "./navigation";
import { ToolSearchDialog } from "./tool-search-dialog";
import { AccountNavigation, type AccountNavigationProps } from "./account-navigation";

export function SiteHeader(accountProps: AccountNavigationProps) {
 const path=usePathname();
 const links=accountProps.account?[...navigationLinks,progressLink]:navigationLinks;
 const [open,setOpen]=useState(false);
 const header=useRef<HTMLElement>(null);
 const toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  function onKey(e:KeyboardEvent){if(e.key==="Escape"){setOpen(false);toggle.current?.focus();}}
  function onPointer(e:PointerEvent){if(e.target instanceof Node&&!header.current?.contains(e.target))setOpen(false);}
  document.addEventListener("keydown",onKey);
  document.addEventListener("pointerdown",onPointer);
  return ()=>{document.removeEventListener("keydown",onKey);document.removeEventListener("pointerdown",onPointer);};
 },[open]);
 return <header className="site-header" ref={header} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <div className="site-width header-inner">
  <Link href="/" className="logo-pill" aria-label="Unstuck home" onClick={()=>setOpen(false)}><span className="brand-orb"/>unstuck</Link>
  <button ref={toggle} className="mobile-menu-toggle" type="button" aria-label={open?"Close navigation menu":"Open navigation menu"} aria-expanded={open} aria-controls="main-navigation" onClick={()=>setOpen(v=>!v)}><Icon key={open?"close":"menu"} className="menu-toggle-icon" name={open?"close":"menu"}/></button>
  <nav id="main-navigation" className={"nav-pill"+(open?" is-open":"")} aria-label="Main navigation">{links.map(l=><Link key={l.href} href={l.href} onClick={()=>setOpen(false)} className={path===l.href||(l.href==="/tools"&&(path.startsWith("/toolkit/")||path==="/focus"))?"selected":""} aria-current={path===l.href?"page":undefined}>{l.label}</Link>)}
   <Link href="/quick-reset" className={"mobile-reset-link"+(path==="/quick-reset"?" selected":"")} aria-current={path==="/quick-reset"?"page":undefined} onClick={()=>setOpen(false)}>Quick Reset</Link>
  </nav>
  <div className="header-action"><ToolSearchDialog/><AccountNavigation {...accountProps}/><Link className="action-primary" href="/quick-reset">Quick Reset</Link></div>
 </div></header>;
}
