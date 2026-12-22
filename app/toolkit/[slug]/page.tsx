import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { tools } from "../../toolkit-data";
import { Icon } from "../../icons";
import { SaveToolButton } from "../../kit-panel";

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return tools.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const tool=tools.find(t=>t.slug===slug);
 return tool?{title:tool.title+" | Unstuck",description:tool.description}:{title:"Toolkit not found | Unstuck"};
}
export default async function ToolkitPage({params}:Props) {
 const {slug}=await params;const index=tools.findIndex(t=>t.slug===slug);const tool=tools[index];
 if(!tool)notFound();
 return <main className="site-width inner-page toolkit-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/#tools">Toolkit</Link><span aria-hidden="true">/</span><span aria-current="page">{tool.title}</span></nav>
  <section className="center-hero compact-hero"><div className="eyebrow-pill"><Icon name={tool.id}/>Workday toolkit</div>
   <h1>{tool.title}</h1><p>{tool.description}</p>
   <div className="hero-actions"><a className="action-primary" href="#exercise">Try the exercise</a><SaveToolButton index={index}/></div>
  </section>
  <div className="detail-layout">
   <div className="detail-main">
    <section className="surface content-panel"><div className="eyebrow-pill"><span className="lime-dot"/>The basics</div><h2>About this toolkit</h2><p>{tool.overview}</p></section>
    <section className="surface content-panel"><div className="eyebrow-pill"><span className="lime-dot"/>Practical tips</div><h2>Ways to get started</h2>
     <ul className="tip-list">{tool.tips.map(t=><li key={t.title}><h3>{t.title}</h3><p>{t.text}</p></li>)}</ul>
    </section>
    <section id="exercise" className="surface content-panel"><div className="eyebrow-pill"><span className="lime-dot"/>Try it now</div><h2>{tool.activity}</h2>
     <p className="mono"><Icon name="clock"/> {tool.minutes} min</p><ol className="result-steps">{tool.steps.map(s=><li key={s}>{s}</li>)}</ol>
    </section>
   </div>
   <aside className="surface content-panel resource-panel"><div className="eyebrow-pill"><span className="lime-dot"/>Keep learning</div><h2>Resources</h2>
    {tool.resources.map(r=><article className="resource" key={r.url}><p className="mono">{r.publisher}</p><h3><a href={r.url}>{r.title} <span aria-hidden="true">↗</span></a></h3><p>{r.description}</p></article>)}
   </aside>
  </div>
  <section className="library-section"><h2>Other toolkits</h2><div className="two-cards">{tools.filter(t=>t.slug!==slug).map(t=><Link href={"/toolkit/"+t.slug} className="surface mini-card" key={t.slug}><span className="lime-arrow"><Icon name="arrow"/></span><h3>{t.title}</h3><p>{t.description}</p></Link>)}</div></section>
 </main>;
}
