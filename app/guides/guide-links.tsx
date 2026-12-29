import Link from "next/link";
import { Icon } from "../icons";
import type { Guide } from "./guides-content";

export function GuideLinks({ guides, heading = "Related guides" }: { guides: Guide[]; heading?: string }) {
  if (!guides.length) return null;
  return <section className="library-section">
    <h2>{heading}</h2>
    <div className="related-cards">{guides.map(guide =>
      <Link href={"/guides/" + guide.slug} className="surface mini-card" key={guide.slug}>
        <span className="lime-arrow"><Icon name="arrow"/></span><h3>{guide.title}</h3><p>{guide.summary}</p>
      </Link>)}
    </div>
  </section>;
}
