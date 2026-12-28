import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "./json-ld";
import { breadcrumbList } from "./seo";

export function LegalPage({title,path,children}:{title:string;path:string;children:ReactNode}) {
 return <main className="site-width legal-page">
  <JsonLd data={breadcrumbList([{name:"Home",path:"/"},{name:title,path}])}/>
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
  <div className="eyebrow-pill"><span className="lime-dot"/>Site information</div>
  <h1>{title}</h1><div className="surface legal-content">{children}</div>
 </main>;
}
