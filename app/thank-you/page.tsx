import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "../seo";

export const metadata: Metadata = pageMetadata({
  title: "Thank You",
  description: "Thank you for supporting Unstuck.",
  path: "/thank-you",
  index: false,
});

// Stripe sends people here after paying. Anyone can open this page, so it must
// not be used as proof of payment.
export default function ThankYou() {
  return <main className="site-width inner-page">
    <section className="center-hero compact-hero">
      <div className="eyebrow-pill"><span className="lime-dot"/>Buy me a coffee</div>
      <h1>Thank you for your support.</h1>
      <p>It means a lot, and it helps keep Unstuck going. Now, back to making your workday a little easier.</p>
      <div className="hero-actions"><Link className="action-primary" href="/">Back to home</Link><Link className="action-secondary" href="/tools">Explore all tools</Link></div>
    </section>
  </main>;
}
