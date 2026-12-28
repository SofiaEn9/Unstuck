"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useTools } from "../toolkit-context";
import { maxMessageLength, maxUserMessages, type HelperReply } from "./helper-model";
import "./helper.css";

type Entry = { role: "user"; text: string } | { role: "helper"; reply: HelperReply };

// The conversation lives only on this page and disappears when the user leaves.
export function SituationHelper() {
  const tools = useTools();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Ignore an answer that arrives after the user has started over.
  const attempt = useRef(0);

  const last = entries[entries.length - 1];
  const lastReply = last?.role === "helper" ? last.reply : null;
  const full = entries.filter(entry => entry.role === "user").length >= maxUserMessages;
  const closed = !pending && (lastReply?.kind === "support" || full);

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (pending) return;
    if (!text) { setError("Write a few words about what’s happening first."); input.current?.focus(); return; }
    const current = ++attempt.current;
    const before = entries;
    const next: Entry[] = [...before, { role: "user", text }];
    setEntries(next); setDraft(""); setError(""); setPending(true);
    try {
      const response = await fetch("/api/helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(entry => ({ role: entry.role, text: entry.role === "user" ? entry.text : entry.reply.text })) }),
      });
      const result = await response.json().catch(() => null);
      if (current !== attempt.current) return;
      if (!response.ok || !result?.kind) throw new Error(result?.error ?? "The helper couldn’t answer. Please try again.");
      setEntries([...next, { role: "helper", reply: result }]);
      // The form disappears after this answer, so move focus somewhere sensible.
      if (result.kind === "support" || next.filter(entry => entry.role === "user").length >= maxUserMessages) heading.current?.focus();
    } catch (problem) {
      if (current !== attempt.current) return;
      // Give the text back so nothing has to be typed again.
      setEntries(before); setDraft(text);
      setError(problem instanceof TypeError ? "Couldn’t connect. Please try again." : problem instanceof Error ? problem.message : "The helper couldn’t answer. Please try again.");
    }
    setPending(false);
  }

  function restart() {
    attempt.current++;
    setEntries([]); setDraft(""); setError(""); setPending(false);
    heading.current?.focus();
  }

  if (!tools.length) return null;
  return <section className="surface situation-helper" aria-labelledby="helper-title">
    <h2 id="helper-title" ref={heading} tabIndex={-1}>Rather describe it?</h2>
    <p className="helper-lead">Say what’s going on in your own words, and the AI helper will point you to a toolkit that fits.</p>
    <div className="helper-chat" role="log" aria-label="Conversation with the helper">
      {entries.map((entry, index) => entry.role === "user"
        ? <div className="helper-message from-user" key={index}><span className="sr-only">You: </span>{entry.text}</div>
        : <div className={"helper-message from-helper " + entry.reply.kind} key={index}><span className="sr-only">Helper: </span>{entry.reply.text}
          {entry.reply.kind === "suggestion" && <Suggestion toolkitId={entry.reply.toolkitId} phrase={entry.reply.phrase}/>}
          {entry.reply.kind === "no-match" && <div className="helper-suggestion"><Link className="text-button" href="/tools">Browse all toolkits</Link></div>}
        </div>)}
      {pending && <p className="muted">Finding something that fits…</p>}
    </div>
    <p className="helper-error" role="alert">{error}</p>
    {closed ? <div className="panel-actions helper-form"><button type="button" className="action-secondary" onClick={restart}>Start over</button></div>
      : <form className="helper-form" onSubmit={send}>
        <label htmlFor="helper-input">{entries.length ? "Your reply" : "What’s going on?"}</label>
        <textarea id="helper-input" ref={input} rows={3} maxLength={maxMessageLength} value={draft} aria-describedby="helper-note" onChange={event => setDraft(event.target.value)} placeholder={entries.length ? "" : "For example: I got criticised in a meeting and need to reply today"}/>
        <p className="helper-note" id="helper-note">For ages 18 and over. Your messages go to Google’s Gemini AI, where people may read them, so please leave out names and private or confidential details. Unstuck doesn’t save the conversation. AI can make mistakes. <Link href="/privacy-policy#ai-helper">How your messages are handled</Link></p>
        <div className="panel-actions">
          <button type="submit" className="action-primary" aria-disabled={pending}>{pending ? "Sending…" : "Send"}</button>
          {entries.length > 0 && <button type="button" className="text-button" onClick={restart}>Start over</button>}
        </div>
      </form>}
  </section>;
}

function Suggestion({ toolkitId, phrase }: { toolkitId: string; phrase: string }) {
  const tool = useTools().find(item => item.id === toolkitId);
  if (!tool) return null;
  return <div className="helper-suggestion">
    <h3>{tool.title}</h3>
    <p className="mono">{tool.minutes} min</p>
    <p className="helper-phrase"><span className="sr-only">A phrase to try: </span>“{phrase}”</p>
    <div className="panel-actions"><Link className="action-primary" href={"/toolkit/" + tool.slug}>Open toolkit</Link></div>
  </div>;
}
