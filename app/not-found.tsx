import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Unstuck",
  description: "This page could not be found. Explore Unstuck’s workday tools instead.",
};

export default function NotFound() {
  return <main className="site-width inner-page">
    <section className="center-hero compact-hero">
      <div className="eyebrow-pill"><span className="lime-dot"/>Page not found</div>
      <h1>Let’s get you unstuck.</h1>
      <p>This page doesn’t exist or may have moved. Try the tool library or a quick check-in.</p>
      <div className="hero-actions"><Link className="action-primary" href="/tools">Explore all tools</Link><Link className="action-secondary" href="/check-in">Start a check-in</Link></div>
    </section>
  </main>;
}
