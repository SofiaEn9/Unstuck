import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "../../icons";
import { JsonLd } from "../../json-ld";
import { absoluteUrl, breadcrumbList, pageMetadata, siteName } from "../../seo";
import { ShareLinks } from "../../share-links";
import { getToolkitContent } from "../../toolkit-content";
import { GuideLinks } from "../guide-links";
import { findGuide, guides, type GuideBlock } from "../guides-content";

type Props = { params: Promise<{ slug: string }> };

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return { title: "Guide not found | Unstuck" };
  return pageMetadata({ title: guide.searchTitle, description: guide.description, path: "/guides/" + guide.slug, imageAlt: `Unstuck workday guide: ${guide.title}` });
}

function Block({ block }: { block: GuideBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("steps" in block) return <ol className="guide-steps">{block.steps.map(step => <li key={step}>{step}</li>)}</ol>;
  if ("list" in block) return <ul className="tip-list">{block.list.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul>;
  const { caption, columns, rows } = block.table;
  // Focusable so keyboard users can scroll a table that is wider than the screen.
  return <div className="guide-table" role="region" aria-label={caption} tabIndex={0}>
    <table>
      <caption className="sr-only">{caption}</caption>
      <thead><tr>{columns.map((column, index) => column ? <th scope="col" key={column}>{column}</th> : <td key={index}/>)}</tr></thead>
      <tbody>{rows.map(([first, ...cells]) => <tr key={first}><th scope="row">{first}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export default async function GuidePage({ params }: Props) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  const { tools } = await getToolkitContent();
  const toolkits = tools.filter(tool => guide.toolkitIds.includes(tool.id));
  const path = "/guides/" + guide.slug;
  const publisher = { "@type": "Organization", name: siteName, url: absoluteUrl("/") };
  return <main className="site-width inner-page toolkit-page">
    <JsonLd data={breadcrumbList([{ name: "Guides", path: "/guides" }, { name: guide.title, path }])}/>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description,
      url: absoluteUrl(path), mainEntityOfPage: absoluteUrl(path), image: absoluteUrl(path + "/opengraph-image"),
      datePublished: guide.published, dateModified: guide.updated, inLanguage: "en", author: publisher, publisher,
    }}/>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/guides">Guides</Link><span aria-hidden="true">/</span><span aria-current="page">{guide.title}</span></nav>
    <section className="center-hero compact-hero">
      <h1>{guide.title}</h1>
      <p className="mono">Updated <time dateTime={guide.updated}>{dateFormat.format(new Date(guide.updated))}</time></p>
    </section>
    <article className="detail-layout">
      <section className="surface content-panel guide-answer"><h2>The short answer</h2><p>{guide.answer}</p>
        <div className="panel-actions"><Link className="action-primary" href={guide.action.href}>{guide.action.label}</Link></div>
      </section>
      {guide.sections.map(section => <section className="surface content-panel guide-section" key={section.heading}>
        <h2>{section.heading}</h2>{section.blocks.map((block, index) => <Block block={block} key={index}/>)}
      </section>)}
      <section className="surface content-panel guide-section"><h2>{guide.action.heading}</h2><p>{guide.action.text}</p>
        <div className="panel-actions"><Link className="action-primary" href={guide.action.href}>{guide.action.label}</Link></div>
      </section>
      {guide.sources && <section className="guide-sources"><h2>Sources</h2>
        <ul>{guide.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}</ul>
      </section>}
    </article>
    <ShareLinks url={absoluteUrl(path)} title={guide.title} heading="Share this guide"/>
    {toolkits.length > 0 && <section className="library-section"><h2>Toolkits that can help</h2>
      <div className="related-cards">{toolkits.map(tool => <Link href={"/toolkit/" + tool.slug} className="surface mini-card" key={tool.slug}><span className="lime-arrow"><Icon name="arrow"/></span><h3>{tool.title}</h3><p>{tool.description}</p></Link>)}</div>
    </section>}
    <GuideLinks guides={guides.filter(other => other !== guide)} heading="More guides"/>
  </main>;
}
