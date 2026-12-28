"use client";

import Link from "next/link";
import { Icon } from "./icons";
import { toggleKit, useKit } from "./kit-store";
import type { Tool } from "./toolkit-data";
import { useTools } from "./toolkit-context";
import { toolIcon } from "./toolkit-model";

// The title link stretches over the card, with the Save button above it.
export function ToolCard({ tool }: { tool: Tool }) {
  const tools = useTools();
  const index = tools.findIndex(item => item.id === tool.id);
  const saved = useKit().saved.includes(index);
  return <article className="surface directory-card">
    <div className="directory-card-top">
      <span className="round-icon"><Icon name={toolIcon(tool)}/></span>
      {index >= 0 && <button type="button" className={"chip save-chip" + (saved ? " selected" : "")} aria-label={saved ? `Saved. Remove ${tool.title}` : `Save ${tool.title}`} onClick={() => toggleKit("saved", index, tools)}>{saved ? "Saved ✓" : "Save"}</button>}
    </div>
    <h3><Link className="directory-card-link" href={"/toolkit/" + tool.slug}>{tool.title}</Link></h3>
    <p>{tool.description}</p>
    <span className="directory-meta" aria-hidden="true"><span className="mono">{tool.minutes} min</span><span>Explore toolkit <Icon name="arrow"/></span></span>
  </article>;
}

// Appears once something is saved, and leads to where it can be found.
export function SavedLink({ className = "action-secondary" }: { className?: string }) {
  const { saved, scripts } = useKit();
  const count = saved.length + scripts.length;
  return count ? <Link className={className} href="/progress#saved">See what I’ve saved ({count})</Link> : null;
}
