import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tools } from "../../toolkit-data";
import { Icon } from "../../icons";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return tools.map(({slug})=>({slug})); }
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const {slug}=await params;
 const tool=tools.find(t=>t.slug===slug);
 return tool ? {title:tool.title+" | Unstuck",description:tool.description} : {title:"Toolkit not found | Unstuck"};
}
export default async function ToolkitPage({params}:Props) {
 const {slug}=await params;
 const tool=tools.find(t=>t.slug===slug);
 if(!tool) notFound();
 return <div className="ambient-bg detail-ambient">
  <div className="orb orb--one" aria-hidden="true"/><div className="orb orb--two" aria-hidden="true"/>
  <div className="workspace">
  <header className="dash-header"><div className="dash-container dash-nav">
   <Link className="dash-brand" href="/" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
   <nav aria-label="Main navigation"><Link href="/#tools">Tools</Link><Link href="/#activities">Activities</Link><Link href="/#my-kit">My Kit</Link></nav>
  </div></header>
  <main className="detail-page dash-container">
   <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/#tools">Toolkit</Link><span aria-hidden="true">/</span><span aria-current="page">{tool.title}</span></nav>
   <section className="detail-hero">
    <span className={"icon-box tone-"+tools.indexOf(tool)}><Icon name={tool.id}/></span>
    <div className="eyebrow"><span className="eyebrow-line"/> WORKDAY TOOLKIT</div>
    <h1>{tool.title}</h1>
    <p>{tool.description}</p>
    <a className="primary" href="#exercise">Try the exercise <Icon name="arrow"/></a>
   </section>
   <div className="detail-layout">
    <div className="detail-main">
     <section><div className="eyebrow"><span className="eyebrow-line"/> THE BASICS</div><h2>About this toolkit</h2><p>{tool.overview}</p></section>
     <section><div className="eyebrow"><span className="eyebrow-line"/> PRACTICAL TIPS</div><h2>Ways to get started</h2>
      <ul className="tip-list">{tool.tips.map(t=><li key={t.title}><h3>{t.title}</h3><p>{t.text}</p></li>)}</ul>
     </section>
     <section id="exercise" className="exercise-box"><div className="eyebrow"><span className="eyebrow-line"/> TRY IT NOW</div><h2>{tool.activity}</h2>
      <p className="duration"><Icon name="clock"/> {tool.minutes} minutes</p>
      <ol className="steps">{tool.steps.map(s=><li key={s}>{s}</li>)}</ol>
     </section>
    </div>
    <aside className="resource-panel"><div className="eyebrow"><span className="eyebrow-line"/> KEEP LEARNING</div><h2>Resources</h2>
     {tool.resources.map(r=><article className="resource" key={r.url}><p className="resource-publisher">{r.publisher}</p><h3><a href={r.url}>{r.title} <span aria-hidden="true">↗</span></a></h3><p>{r.description}</p></article>)}
    </aside>
   </div>
   <section className="related"><div className="eyebrow"><span className="eyebrow-line"/> MORE TO EXPLORE</div><h2>Other toolkits</h2>
    <div className="related-grid">{tools.filter(t=>t.slug!==slug).map(t=><Link className="related-link" href={"/toolkit/"+t.slug} key={t.slug}><Icon name={t.id}/><span>{t.title}</span><Icon name="arrow"/></Link>)}</div>
   </section>
   <Link className="text-link" href="/#tools">← Back to the toolkit</Link>
  </main>
  <footer><div className="dash-container footer-inner"><span className="dash-brand"><span className="brand-orb"/>unstuck</span><span>Practical support for your workday.</span></div></footer>
  </div>
 </div>;
}
