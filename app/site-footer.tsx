import Link from "next/link";
import { navigationLinks } from "./navigation";

export function SiteFooter() {
 return <footer className="site-footer">
  <div className="footer-content">
   <div className="footer-brand">
    <Link href="/" className="logo-pill" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
    <p>Practical tools and gentle guidance for navigating your workday.</p>
   </div>
   <nav className="footer-explore" aria-label="Explore">
    <h2>Explore</h2>
    {navigationLinks.filter(link=>link.href!=="/").map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}
    <Link href="/focus">Focus Timer</Link>
    <Link href="/quick-reset">Quick Reset</Link>
    <Link href="/settings">Settings</Link>
   </nav>
   <section className="footer-support" aria-labelledby="footer-support-heading">
    <h2 id="footer-support-heading">Support disclaimer</h2>
    <p>Unstuck offers general workplace wellbeing tools. It does not replace medical advice, diagnosis, treatment or psychological support. For personal health concerns, speak with a qualified professional. If you are in immediate danger, contact local emergency services.</p>
    <nav className="footer-legal" aria-label="Legal information">
     <Link href="/terms">Terms</Link><Link href="/privacy-policy">Privacy</Link><Link href="/cookies">Cookies</Link><Link href="/admin/newsletter">Newsletter admin</Link>
    </nav>
   </section>
  </div>
 </footer>;
}
