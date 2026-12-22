"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links=[{href:"/",label:"Home"},{href:"/check-in",label:"Check-in"},{href:"/tools",label:"Tools"},{href:"/my-kit",label:"My Kit"},{href:"/daily-rhythm",label:"Daily Rhythm"}];
export function SiteHeader() {
 const path=usePathname();
 return <header className="site-header"><div className="site-width header-inner">
  <Link href="/" className="logo-pill" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
  <nav className="nav-pill" aria-label="Main navigation">{links.map(l=><Link key={l.href} href={l.href} className={path===l.href||(l.href==="/tools"&&(path.startsWith("/toolkit/")||path==="/focus"))?"selected":""} aria-current={path===l.href?"page":undefined}>{l.label}</Link>)}</nav>
  <div className="header-action"><Link className="action-primary" href="/quick-reset">Quick Reset</Link></div>
 </div></header>;
}
