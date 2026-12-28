import Link from "next/link";
import { navigationLinks, progressLink } from "./navigation";

export function SiteFooter({loggedIn}:{loggedIn:boolean}) {
 return <footer className="site-footer">
  <div className="footer-content">
   <div className="footer-brand">
    <Link href="/" className="logo-pill" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
    <p>Practical tools and gentle guidance for navigating your workday.</p>
   </div>
   <nav className="footer-explore" aria-label="Explore">
    <h2>Explore</h2>
    {navigationLinks.filter(link=>link.href!=="/").map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}
    {loggedIn&&<Link href={progressLink.href}>{progressLink.label}</Link>}
    {loggedIn&&<Link href="/settings">Settings</Link>}
   </nav>
   <section className="footer-support" aria-labelledby="footer-support-heading">
    <h2 id="footer-support-heading">Support disclaimer</h2>
    <p>Unstuck offers general workplace wellbeing tools, not medical or psychological care. For health concerns, speak with a qualified professional. In immediate danger, contact local emergency services.</p>
    <nav className="footer-legal" aria-label="Legal information">
     <Link href="/terms">Terms</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/cookies">Cookie Policy</Link>
    </nav>
   </section>
  </div>
 </footer>;
}
