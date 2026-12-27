"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useProfileDetails } from "./profile-context";
import { unsubscribeFromProfile } from "./newsletter-actions";

type Names = { firstName: string; lastName: string };
const profileChange = "unstuck-profile-change";
function subscribeToProfile(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(profileChange, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(profileChange, callback);
  };
}
function readProfile(key: string) {
  try { return key ? localStorage.getItem(key) : null; }
  catch { return null; }
}
const emptyProfile = () => null;

export function ProfileSettings() {
  const profile = useProfileDetails();
  const fullName = profile?.name?.trim().split(/\s+/) ?? [];
  const initialFirst = fullName[0] || profile?.firstName || "";
  const initialLast = fullName.slice(1).join(" ");
  const email = profile?.email ?? "";
  const storageKey = email ? `unstuck.profile-details:${email.toLowerCase()}` : "";
  const saved = useSyncExternalStore(subscribeToProfile, () => readProfile(storageKey), emptyProfile);
  let names: Names = { firstName: initialFirst, lastName: initialLast };
  try {
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<Names>;
      names = {
        firstName: typeof parsed.firstName === "string" ? parsed.firstName : initialFirst,
        lastName: typeof parsed.lastName === "string" ? parsed.lastName : initialLast,
      };
    }
  } catch { /* Keep the available account details. */ }
  const [draft, setDraft] = useState<Names>(names);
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

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updated = { firstName: draft.firstName.trim(), lastName: draft.lastName.trim() };
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
      window.dispatchEvent(new Event(profileChange));
      setEditing(false);
      setStatus("Name saved in this browser.");
    } catch {
      setStatus("Could not save your name in this browser.");
    }
  }

  return <section className="profile-settings profile-card" aria-label="Profile details">
    <div className="profile-card-heading">
      <h2>Personal details</h2>
      {email && !editing && <button type="button" className="profile-edit" aria-label="Edit first and last name" onClick={() => { setDraft(names); setStatus(""); setEditing(true); }}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m15 5 4 4M4 20l4.5-1 12-12a2.8 2.8 0 0 0-4-4l-12 12L4 20Z"/>
        </svg>
      </button>}
    </div>
    {editing ? <form className="profile-name-form" onSubmit={save}>
      <label>First name<input autoFocus maxLength={100} autoComplete="given-name" value={draft.firstName} onChange={e => setDraft({ ...draft, firstName: e.target.value })}/></label>
      <label>Last name<input maxLength={100} autoComplete="family-name" value={draft.lastName} onChange={e => setDraft({ ...draft, lastName: e.target.value })}/></label>
      <div className="profile-edit-actions">
        <button className="action-primary" type="submit">Save name</button>
        <button className="profile-cancel" type="button" onClick={() => { setEditing(false); setStatus(""); }}>Cancel</button>
      </div>
    </form> : <dl className="profile-name-list">
      <div><dt>First name</dt><dd>{names.firstName || "—"}</dd></div>
      <div><dt>Last name</dt><dd>{names.lastName || "—"}</dd></div>
    </dl>}
    <dl className="profile-name-list"><div><dt>Email address</dt><dd>{email || "Log in to see your email"}</dd></div></dl>
    <label className="profile-subscription">
      <input ref={checkbox} type="checkbox" checked={subscribed === true} disabled={subscribed !== true || updating} onChange={unsubscribe}/>
      <span>Subscribed to the Newsletter{subscribed == null && <small> Status unavailable</small>}</span>
    </label>
    {subscribed === true && <small>Uncheck this box to unsubscribe.</small>}
    {updating && <p role="status">Unsubscribing…</p>}
    <p role="status">{newsletterStatus}</p>
    <p role="status">{status}</p>
  </section>;
}
