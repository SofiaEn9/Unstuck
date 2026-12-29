import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "../../json-ld";
import { absoluteUrl, breadcrumbList, pageMetadata, siteName } from "../../seo";
import { ToolkitFeedback } from "../../toolkit-feedback";
import { ShareLinks } from "../../share-links";
import { getToolkitContent } from "../../toolkit-content";
import { GuideLinks } from "../../guides/guide-links";
import { guides } from "../../guides/guides-content";
import { Icon } from "../../icons";
import { relatedTools } from "../../recommendation";
import { toolIcon } from "../../toolkit-model";
import { toolkitVideos } from "../../toolkit-videos";
import { VideoEmbed } from "../../video-embed";
import { SaveToolButton } from "../../kit-panel";
import { GuidedPractice, ScenarioPractice } from "../../practice-interactions";
import { PracticeLog } from "../../progress/practice-log";

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {tools}=await getToolkitContent();
 const {slug}=await params;const tool=tools.find(t=>t.slug===slug);
 if(!tool)return {title:"Toolkit not found | Unstuck"};
 // Keep the full sentence within the length search results usually show.
 const detailed=`${tool.description} Includes practical tips, example phrases and a guided ${tool.minutes}-minute exercise.`;
 return pageMetadata({
  title:`${tool.title}: Tips & ${tool.minutes}-Minute Exercise`,
  description:detailed.length<=160?detailed:tool.description,
  path:"/toolkit/"+tool.slug,
  imageAlt:`Unstuck toolkit: ${tool.title}, a ${tool.minutes}-minute guided exercise`,
 });
}
export default async function ToolkitPage({params}:Props) {
 const {tools,practiceExamples}=await getToolkitContent();
 const {slug}=await params;const index=tools.findIndex(t=>t.slug===slug);const tool=tools[index];
 if(!tool)notFound();
 const example=practiceExamples[slug];
 const video=toolkitVideos[tool.id];
 return <main className="site-width inner-page toolkit-page">
  <JsonLd data={breadcrumbList([{name:"Toolkit",path:"/tools"},{name:tool.title,path:"/toolkit/"+tool.slug}])}/>
  <JsonLd data={{
   "@context":"https://schema.org","@type":"LearningResource",name:tool.title,description:tool.description,
   url:absoluteUrl("/toolkit/"+tool.slug),inLanguage:"en",learningResourceType:"Guided exercise",timeRequired:`PT${tool.minutes}M`,
   isPartOf:{"@type":"WebSite",name:siteName,url:absoluteUrl("/")},
  }}/>
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/tools">Toolkit</Link><span aria-hidden="true">/</span><span aria-current="page">{tool.title}</span></nav>
  <section className="center-hero compact-hero"><div className="eyebrow-pill"><Icon name={toolIcon(tool)}/>Workday toolkit</div>
   <h1>{tool.title}</h1><p>{tool.description}</p>
   <div className="hero-actions"><a className="action-primary" href="#exercise">Try the exercise</a><SaveToolButton index={index}/></div>
  </section>
  <div className="detail-layout">
   <div className="detail-main">
    <section className="surface content-panel"><h2>About this toolkit</h2><p>{tool.overview}</p></section>
    <section id="exercise" className="surface content-panel"><h2>{tool.activity}</h2>
     <p className="mono"><Icon name="clock"/> {tool.minutes} min</p><GuidedPractice key={slug} toolkitId={tool.id} steps={tool.steps} reflection={example.reflection}/>
     <p className="tool-takeaway"><strong>Key takeaway</strong> {tool.takeaway}</p>
    </section>
    {video&&<VideoEmbed key={video.youtubeId} video={video}/>}
    <section className="surface content-panel"><h2>Ways to get started</h2>
     <ul className="tip-list">{tool.tips.map(t=><li key={t.title}><h3>{t.title}</h3><p>{t.text}</p></li>)}</ul>
    </section>
    <ScenarioPractice key={slug} scenario={tool.scenario} alternative={example.alternative} before={example.before} script={tool.script} index={index}/>
    <section className="surface content-panel"><h2>Tried this in a real situation?</h2>
     <p>Skills grow when you use them. Record the moments you put this toolkit into practice.</p>
     <PracticeLog key={slug} toolkitId={tool.id} kind="at_work"/>
    </section>
   </div>
  </div>
  <ShareLinks url={absoluteUrl("/toolkit/"+tool.slug)} title={tool.title} heading="Share this toolkit"/>
  <ToolkitFeedback key={tool.id} toolkitId={tool.id} title={tool.title}/>
  <section className="library-section"><h2>Related toolkits</h2><div className="related-cards">{relatedTools(tools,tool).map(t=><Link href={"/toolkit/"+t.slug} className="surface mini-card" key={t.slug}><span className="lime-arrow"><Icon name="arrow"/></span><h3>{t.title}</h3><p>{t.description}</p></Link>)}</div><p className="kit-page-action"><Link className="action-secondary" href="/tools">View all tools</Link></p></section>
  <GuideLinks guides={guides.filter(guide=>guide.toolkitIds.includes(tool.id))}/>
 </main>;
}
