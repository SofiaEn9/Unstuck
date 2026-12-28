"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useProfileDetails } from "./profile-context";
import { unsubscribeFromProfile } from "./newsletter-actions";
import { updateDisplayName } from "./profile-actions";

export function ProfileSettings() {
  const profile = useProfileDetails();
  const name = profile?.name ?? "";
  const email = profile?.email ?? "";
  const [draft, setDraft] = useState(name);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [unsubscribed, setUnsubscribed] = useState(false);
  const [updating, setUpdating] = useState(false);
  const subscribed = unsubscribed ? false : profile?.subscribed;
  const checkbox = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (checkbox.current) checkbox.current.indeterminate = subscribed == null;
  }, [subscribed]);

  async function unsubscribe() {
    if (subscribed !== true || updating) return;
    setUpdating(true);
    setNewsletterStatus("");
    try {
      const result = await unsubscribeFromProfile();
      if (result.ok) setUnsubscribed(true);
      setNewsletterStatus(result.message);
    } catch {
      setNewsletterStatus("Could not unsubscribe. Please try again.");
    } finally {
      setUpdating(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setStatus("");
    try {
      const result = await updateDisplayName(draft);
      if (result.ok) setEditing(false);
      setStatus(result.message);
    } catch {
      setStatus("Could not save your name. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return <section className="profile-settings profile-card" aria-label="Profile details">
    <div className="profile-card-heading">
      <h2>Personal details</h2>
      {email && !editing && <button type="button" className="profile-edit" aria-label="Edit name" onClick={() => { setDraft(name); setStatus(""); setEditing(true); }}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12L4 20Z"/>
        </svg>
      </button>}
    </div>
    {editing ? <form className="profile-name-form" onSubmit={save}>
      <label>Name<input autoFocus required maxLength={100} autoComplete="name" value={draft} onChange={e => setDraft(e.target.value)}/></label>
      <div className="profile-edit-actions">
        <button className="action-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save name"}</button>
        <button className="profile-cancel" type="button" disabled={saving} onClick={() => { setEditing(false); setStatus(""); }}>Cancel</button>
      </div>
    </form> : <dl className="profile-name-list">
      <div><dt>Name</dt><dd>{name || "—"}</dd></div>
    </dl>}
    <dl className="profile-name-list"><div><dt>Email address</dt><dd>{email || "Log in to see your email"}</dd></div></dl>
    <label className="profile-subscription">
      <input ref={checkbox} type="checkbox" checked={subscribed === true} disabled={subscribed !== true || updating} onChange={unsubscribe}/>
      <span>Subscribed to the Newsletter{subscribed == null && <small> Status unavailable</small>}</span>
    </label>
    {subscribed === true && <small>Uncheck this box to unsubscribe.</small>}
    {updating && <p role="status">Unsubscribing…</p>}
    {profile && <p>Saving your progress is {profile.saveProgress ? "on" : "off"}. <Link className="progress-settings-link" href="/progress#your-data">Manage saved progress</Link></p>}
    <p role="status">{newsletterStatus}</p>
    <p role="status">{status}</p>
  </section>;
}
