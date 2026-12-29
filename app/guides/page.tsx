import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "../icons";
import { JsonLd } from "../json-ld";
import { absoluteUrl, pageMetadata } from "../seo";
import { ShareLinks } from "../share-links";
import { guides } from "./guides-content";

export const metadata: Metadata = pageMetadata({
  title: "Guides for Focus, Stress and Workload",
  description: "Short, practical guides to everyday work problems: choosing a focus timer, handling too much work, resetting after meetings and setting priorities.",
  path: "/guides",
});

export default function GuidesPage() {
  return <main className="site-width inner-page">
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "ItemList", name: "Workday guides",
      itemListElement: guides.map((guide, index) => ({ "@type": "ListItem", position: index + 1, name: guide.title, url: absoluteUrl("/guides/" + guide.slug) })),
    }}/>
    <section className="center-hero compact-hero">
      <h1>Guides for your workday.</h1>
      <p>Clear answers to common work problems, each with something you can try right away.</p>
    </section>
    <div className="tool-directory">{guides.map(guide =>
      <article className="surface directory-card" key={guide.slug}>
        <span className="round-icon"><Icon name={guide.icon}/></span>
        <h2 className="guide-card-title"><Link className="directory-card-link" href={"/guides/" + guide.slug}>{guide.title}</Link></h2>
        <p>{guide.summary}</p>
        <span className="directory-meta" aria-hidden="true"><span/><span>Read guide <Icon name="arrow"/></span></span>
      </article>)}
    </div>
    <ShareLinks url={absoluteUrl("/guides")} title="Guides for your workday" heading="Share these guides"/>
  </main>;
}
