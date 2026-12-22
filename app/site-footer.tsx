import Link from "next/link";

export function SiteFooter() {
 return <footer className="site-footer">
  <div className="dash-container footer-content">
   <Link href="/" className="dash-brand" aria-label="Unstuck home"><span className="brand-orb"/>unstuck</Link>
   <nav aria-label="Footer navigation"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/cookies">Cookies</Link></nav>
  </div>
 </footer>;
}
