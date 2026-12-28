import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { KitPanel } from "../kit-panel";
export const metadata: Metadata = pageMetadata({
  title: "My Saved Workday Toolkit",
  description: "Return to your saved Unstuck tools, phrases and activities in your personal workday kit.",
  path: "/my-kit",
  index: false,
});
export default function Page(){return <main className="site-width inner-page my-kit-page">
 <section className="center-hero compact-hero"><div className="eyebrow-pill"><span className="lime-dot"/>Personal toolkit</div><h1>Your saved kit.</h1><p>Keep the activities you return to close at hand.</p></section>
 <div className="narrow-content"><KitPanel standalone/><p className="kit-page-action"><Link className="action-primary" href="/tools">Explore the toolkit</Link></p></div>
 </main>;}
