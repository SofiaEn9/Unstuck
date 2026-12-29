import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "../json-ld";
import { absoluteUrl, pageMetadata } from "../seo";
import { getToolkitContent } from "../toolkit-content";
import { Icon } from "../icons";
import { ShareLinks } from "../share-links";
import { ToolDirectory } from "../tool-directory";

export const metadata: Metadata = pageMetadata({
  title: "Workday Tools for Communication, Planning and Stress",
  description: "Browse practical tools for feedback, difficult conversations, priorities, boundaries and stress at work. Each has tips, phrases and a short exercise.",
  path: "/tools",
});

export default async function ToolsPage(){
 const {tools}=await getToolkitContent();
 return <main className="site-width inner-page tools-page">
  <JsonLd data={{
   "@context":"https://schema.org","@type":"ItemList",name:"Workday toolkits",
   itemListElement:tools.map((tool,index)=>({"@type":"ListItem",position:index+1,name:tool.title,url:absoluteUrl("/toolkit/"+tool.slug)})),
  }}/>
  <section className="center-hero compact-hero">
   <h1>Explore workday tools.</h1>
   <p>Choose a situation to find practical tips, ready-to-use phrases and a short guided exercise.</p>
  </section>
  <ToolDirectory/>
  <Link href="/focus" className="surface mini-card focus-link-card"><span className="round-icon"><Icon name="clock"/></span><span><strong>Need to concentrate?</strong><span className="muted">Open the focus timer with ambient sounds.</span></span><span className="lime-arrow"><Icon name="arrow"/></span></Link>
  <ShareLinks url={absoluteUrl("/tools")} title="Practical workday tools" heading="Share these tools"/>
 </main>;
}
