import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "./json-ld";
import { absoluteUrl, hasSiteUrl, homeTitle, siteDescription, siteName } from "./seo";
import { getToolkitContent } from "./toolkit-content";
import { Icon } from "./icons";
import { toolIcon } from "./toolkit-model";

export const metadata:Metadata={
 ...(hasSiteUrl?{alternates:{canonical:"/"}}:{}),
 openGraph:{title:homeTitle,description:siteDescription,siteName,locale:"en_US",type:"website",...(hasSiteUrl?{url:"/"}:{})},
 twitter:{card:"summary_large_image",title:homeTitle,description:siteDescription},
};

export default async function Home() {
 const {tools}=await getToolkitContent();
 const featured=tools.filter(t=>["reset","feedback","boundary"].includes(t.id));
 return <main className="site-width home-page">
  <JsonLd data={{"@context":"https://schema.org","@type":"WebSite",name:siteName,url:absoluteUrl("/"),description:siteDescription,inLanguage:"en"}}/>
  <section className="center-hero home-hero">
   <div className="eyebrow-pill"><span className="lime-dot"/>Calm workday navigation</div>
   <h1>Find your next step.</h1>
   <p>Get practical tools for focus, stress and communication at work, whatever your day brings.</p>
   <div className="hero-actions"><Link className="action-primary" href="/check-in">Start a check-in</Link><Link className="action-secondary" href="/tools">Explore all tools</Link></div>
  </section>
  <section className="library-section" id="tools">
   <div className="eyebrow-pill"><span className="lime-dot"/>Practical library</div>
   <h2>Featured toolkits</h2>
   <p className="section-lead">A few places to start. Explore the full library for more situations.</p>
   <div className="tool-directory">{featured.map(t=><Link href={"/toolkit/"+t.slug} className="surface directory-card" key={t.slug}>
    <span className="round-icon"><Icon name={toolIcon(t)}/></span><h3>{t.title}</h3><p>{t.description}</p>
    <span className="directory-meta"><span className="mono">{t.minutes} min</span><span>Explore toolkit <Icon name="arrow"/></span></span>
   </Link>)}</div>
   <p className="kit-page-action"><Link className="action-secondary" href="/tools">View all tools</Link></p>
  </section>
 </main>;
}
