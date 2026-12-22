import Link from "next/link";
import { tools } from "./toolkit-data";
import { Icon } from "./icons";
import { CheckInPanel } from "./check-in-panel";
import { KitPanel } from "./kit-panel";

export default function Home() {
 const featured=tools.filter(t=>["reset","feedback","boundary"].includes(t.id));
 return <main className="site-width home-page">
  <section className="center-hero home-hero">
   <div className="eyebrow-pill"><span className="lime-dot"/>Calm workday navigation</div>
   <h1>Find your next step.</h1>
   <p>Whatever your workday brings, get a practical tool for the moment in front of you.</p>
   <div className="hero-actions"><a className="action-primary" href="#check-in">Start a check-in</a><Link className="action-secondary" href="/tools">Explore all tools</Link></div>
  </section>
  <div className="home-workspace" id="check-in"><CheckInPanel/><KitPanel/></div>
  <section className="library-section" id="tools">
   <div className="eyebrow-pill"><span className="lime-dot"/>Practical library</div>
   <h2>Featured toolkits</h2>
   <p className="section-lead">A few places to start. Explore the full library for more situations.</p>
   <div className="tool-directory">{featured.map(t=><Link href={"/toolkit/"+t.slug} className="surface directory-card" key={t.slug}>
    <span className="round-icon"><Icon name={t.id}/></span><h3>{t.title}</h3><p>{t.description}</p>
    <span className="directory-meta"><span className="mono">{t.minutes} min</span><span>Explore toolkit <Icon name="arrow"/></span></span>
   </Link>)}</div>
   <p className="kit-page-action"><Link className="action-secondary" href="/tools">View all tools</Link></p>
  </section>
 </main>;
}
