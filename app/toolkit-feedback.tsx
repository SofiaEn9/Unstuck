"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { feedbackKinds, messageLimit } from "./feedback-model";

export function ToolkitFeedback({ toolkitId, title }: { toolkitId: string; title: string }) {
 const dialog = useRef<HTMLDialogElement>(null);
 const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
 const [error, setError] = useState("");

 function open() {
  if (status === "sent") setStatus("idle");
  setError("");
  dialog.current?.showModal();
 }

 async function send(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(event.currentTarget));
  setStatus("sending"); setError("");
  try {
   const response = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, toolkitId }) });
   if (!response.ok) {
    const result = await response.json().catch(() => null);
    setError(result?.error || "Something went wrong. Please try again.");
    setStatus("idle");
    return;
   }
   setStatus("sent");
  } catch {
   setError("Couldn’t connect. Please try again.");
   setStatus("idle");
  }
 }

 return <div className="toolkit-feedback">
  <button type="button" className="text-button" aria-haspopup="dialog" onClick={open}>Have a suggestion for this toolkit?</button>
  <dialog ref={dialog} className="account-dialog feedback-dialog" aria-labelledby="feedback-title">
   <div className="account-dialog-content">
    <button className="account-close" type="button" aria-label="Close feedback form" onClick={() => dialog.current?.close()}>×</button>
    <h2 id="feedback-title">Share your feedback</h2>
    <div role="status">{status === "sent" && <p>Thank you. Your feedback has been sent.</p>}</div>
    {status === "sent"
     ? <button type="button" className="action-primary" autoFocus onClick={() => dialog.current?.close()}>Close</button>
     : <form onSubmit={send}>
      <p>About <strong>{title}</strong></p>
      <fieldset><legend>Type of feedback</legend>
       {Object.entries(feedbackKinds).map(([value, label]) => <label key={value}><input type="radio" name="kind" value={value} defaultChecked={value === "idea"}/>{label}</label>)}
      </fieldset>
      <label>Your message<textarea name="message" required maxLength={messageLimit} rows={5} aria-describedby="feedback-privacy"/></label>
      <label>Email address (optional)<input name="email" type="email" maxLength={254} autoComplete="email" aria-describedby="feedback-email-note"/></label>
      <p id="feedback-email-note" className="account-note">Only used if we need to reply to you.</p>
      {/* Hidden from people. Bots that fill in every field give themselves away. */}
      <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      <p id="feedback-privacy" className="account-note">Please leave out confidential work information and health details. See our <Link href="/privacy-policy#feedback">Privacy Policy</Link>.</p>
      {error && <p className="feedback-error" role="alert">{error}</p>}
      <button className="action-primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send feedback"}</button>
     </form>}
   </div>
  </dialog>
 </div>;
}
