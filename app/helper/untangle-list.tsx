"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { askHelper, HelperNote } from "./ask-helper";
import { maxListLength, type ToDoReply } from "./helper-model";

// The list and the answer live only on this page and disappear when the user leaves.
export function UntangleList({ intention, onUse }: { intention: string; onUse: (priority: string) => boolean }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState("");
  const [reply, setReply] = useState<ToDoReply | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // Ignore an answer that arrives after the user has closed this.
  const attempt = useRef(0);
  const answered = reply !== null && reply.kind !== "no-match";

  // The button or form that was just used disappears, so move focus to what replaced it.
  useEffect(() => { if (open) (answered ? heading : input).current?.focus(); }, [open, answered]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (!list.trim()) { setError("Write down a few things on your mind first."); input.current?.focus(); return; }
    const current = ++attempt.current;
    setError(""); setReply(null); setPending(true);
    const result = await askHelper<ToDoReply>("to-do", { list });
    if (current !== attempt.current) return;
    setPending(false);
    if ("error" in result) setError(result.error + " Your list is still here, or you can choose a priority yourself.");
    else setReply(result.reply);
  }
  function close() {
    attempt.current++;
    setOpen(false); setReply(null); setPending(false); setError(""); setList("");
  }

  if (!open) return intention ? null : <div className="untangle">
    <p>Too much on your mind to pick one?</p>
    <div className="panel-actions"><button type="button" className="action-secondary" onClick={() => setOpen(true)}>Untangle my to-do list</button></div>
  </div>;

  if (reply?.kind === "support") return <div className="untangle">
    <h3 ref={heading} tabIndex={-1}>You deserve support with this</h3>
    <p className="helper-support">{reply.text}</p>
    <div className="panel-actions"><button type="button" className="text-button" onClick={close}>Close</button></div>
  </div>;

  if (reply?.kind === "plan") return <div className="untangle">
    <h3 ref={heading} tabIndex={-1}>One thing for today</h3>
    <p className="day-priority">{reply.priority}</p>
    <p>{reply.reason}</p>
    <p className="helper-first-step"><span className="helper-label">Small first step</span>{reply.firstStep}</p>
    {reply.later.length > 0 && <><h4>What can wait</h4><ul>{reply.later.map((item, index) => <li key={index}>{item}</li>)}</ul></>}
    <div className="panel-actions">
      {intention === reply.priority ? <span className="muted">Saved as your priority today.</span>
        : <button type="button" className="action-primary" onClick={() => { if (onUse(reply.priority)) heading.current?.focus(); }}>Save as my priority today</button>}
      <button type="button" className="text-button" onClick={() => setReply(null)}>Edit my list</button>
      <button type="button" className="text-button" onClick={close}>Close</button>
    </div>
    <p className="helper-note">AI can make mistakes, and you know best what’s urgent. Only the priority is saved, so copy anything else you want to keep.</p>
  </div>;

  return <div className="untangle">
    <h3>Untangle my to-do list</h3>
    <form className="helper-form" onSubmit={send}>
      <label htmlFor="untangle-input">What’s on your mind?</label>
      <textarea id="untangle-input" ref={input} rows={5} maxLength={maxListLength} value={list} aria-describedby="untangle-note" onChange={event => setList(event.target.value)} placeholder="For example: slides for Thursday, reply to the client, book travel, that report I keep avoiding"/>
      <HelperNote id="untangle-note" sent="What you write goes"/>
      <div role="status">{pending ? <p>Finding one thing to start with…</p> : reply?.kind === "no-match" && <p className="helper-notice">{reply.text}</p>}</div>
      <p className="helper-error" role="alert">{error}</p>
      <div className="panel-actions">
        <button type="submit" className="action-primary" aria-disabled={pending}>{pending ? "Untangling…" : "Find my priority"}</button>
        <button type="button" className="text-button" onClick={close}>Cancel</button>
      </div>
    </form>
  </div>;
}
