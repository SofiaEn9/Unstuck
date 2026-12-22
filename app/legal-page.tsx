import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({title,children}: {title:string;children:ReactNode}) {
 return <div className="ambient-bg">
  <div className="orb orb--one" aria-hidden="true"/><div className="orb orb--two" aria-hidden="true"/>
  <div className="workspace">
   <header className="dash-header"><div className="dash-container dash-nav">
    <Link href="/" className="dash-brand" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
    <nav aria-label="Main navigation"><Link href="/#tools">Tools</Link><Link href="/#activities">Activities</Link><Link href="/#my-kit">My Kit</Link></nav>
   </div></header>
   <main className="dash-container legal-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
    <h1>{title}</h1>
    {children}
   </main>
  </div>
 </div>;
}
