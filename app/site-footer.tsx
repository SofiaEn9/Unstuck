import Link from "next/link";
import { getCoffeeLink, isTestLink } from "./coffee-link";
import { Icon } from "./icons";
import { navigationLinks, progressLink } from "./navigation";

export function SiteFooter({loggedIn}:{loggedIn:boolean}) {
 const coffeeLink=getCoffeeLink();
 return <footer className="site-footer">
  <div className="footer-content">
   <div className="footer-brand">
    <Link href="/" className="logo-pill" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
    <p>Practical tools and gentle guidance for navigating your workday.</p>
    {coffeeLink&&<div className="footer-coffee">
     <p>Finding Unstuck helpful? Tips are optional and always appreciated.</p>
     {/* A new tab keeps an exercise or focus session in progress. */}
     <a className="action-secondary" href={coffeeLink} target="_blank" rel="noopener noreferrer" aria-label="Buy me a coffee (opens in a new tab)"><Icon name="coffee"/>Buy me a coffee</a>
     {isTestLink(coffeeLink)&&<p className="coffee-demo"><strong>Workshop demo:</strong> no real payments. Please don’t enter your own card. Use test card 4242 4242 4242 4242, any future date and any CVC.</p>}
    </div>}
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
