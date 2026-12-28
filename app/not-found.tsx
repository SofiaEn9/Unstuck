import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Unstuck",
  description: "This page could not be found. Explore Unstuck’s workday tools instead.",
};

export default function NotFound() {
  return <main className="site-width inner-page">
    <section className="center-hero compact-hero">
      <div className="eyebrow-pill"><span className="lime-dot"/>Error 404</div>
      <h1>Page not found</h1>
      <p>This page doesn’t exist or may have moved. Let’s get you unstuck: head back home or browse the tools.</p>
      <div className="hero-actions"><Link className="action-primary" href="/">Back to home</Link><Link className="action-secondary" href="/tools">Explore all tools</Link></div>
    </section>
  </main>;
}
