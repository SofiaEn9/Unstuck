"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { headspaces } from "../headspaces";
import { useTools } from "../toolkit-context";
import { deleteEntry } from "./actions";
import { helpedOptions, type EntryType } from "./progress-model";
import type { CheckInRecord, PracticeRecord } from "./progress-summary";

type Item = { type: EntryType; id: string; date: string; created: string; toolkitId: string | null; text: string; note: string };

export function EntryList({ checkIns, practice, formatDay }: { checkIns: CheckInRecord[]; practice: PracticeRecord[]; formatDay: (date: string) => string }) {
  const tools = useTools();
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const summary = useRef<HTMLElement>(null);

  const items: Item[] = [
    ...checkIns.map(entry => ({
      type: "check-in" as const, id: entry.id, date: entry.occurred_on, created: entry.created_at, toolkitId: entry.recommended_id,
      text: "Check-in: " + (headspaces.find(item => item.key === entry.headspace)?.label ?? ""), note: "suggested",
    })),
    ...practice.map(entry => ({
      type: "practice" as const, id: entry.id, date: entry.occurred_on, created: entry.created_at, toolkitId: entry.toolkit_id,
      text: (entry.kind === "exercise" ? "Finished an exercise" : "Used at work") + (entry.helped ? ` (helped: ${helpedOptions.find(option => option.value === entry.helped)?.label.toLowerCase()})` : ""), note: "",
    })),
  ].sort((a, b) => b.date.localeCompare(a.date) || b.created.localeCompare(a.created));

  async function remove(item: Item) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    let ok = false;
    try { ok = (await deleteEntry(item.type, item.id)).ok; } catch { /* Shown below. */ }
    setBusy(false);
    setMessage(ok ? "Entry deleted." : "Couldn’t delete this entry. Please try again.");
    if (ok) {
      setAsking(null);
      // The deleted row is gone, so move focus somewhere that still exists.
      summary.current?.focus();
    }
  }

  return <details className="entry-list">
    <summary ref={summary}>See or delete this month’s entries ({items.length})</summary>
    <p role="status" className="muted">{message}</p>
    <ul>{items.map(item => {
      const tool = tools.find(candidate => candidate.id === item.toolkitId);
      const name = `${item.text}, ${formatDay(item.date)}`;
      return <li key={item.id}>
        <div>
          <strong>{item.text}</strong>
          <p>{formatDay(item.date)} · {item.note && item.note + " "}{tool ? <Link href={"/toolkit/" + tool.slug}>{tool.title}</Link> : "a toolkit that was removed"}</p>
        </div>
        {asking === item.id ? <div className="entry-confirm" role="group" aria-label={`Delete ${name}?`}>
          <button type="button" className="action-secondary" autoFocus onClick={() => setAsking(null)}>Keep</button>
          <button type="button" className="action-secondary danger" aria-disabled={busy} onClick={() => remove(item)}>{busy ? "Deleting…" : "Delete for good"}</button>
        </div> : <button type="button" className="text-button" aria-label={`Delete ${name}`} onClick={() => { setMessage(""); setAsking(item.id); }}>Delete</button>}
      </li>;
    })}</ul>
  </details>;
}
