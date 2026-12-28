"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useProfileDetails } from "../settings/profile-context";
import { deleteAllProgress, setProgressSaving } from "./actions";
import { setOfferDeclined } from "./offer-choice";

export function DataControls({ hasEntries }: { hasEntries: boolean }) {
  const saving = useProfileDetails()?.saveProgress;
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function turnOff() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    let ok = false;
    try { ok = (await setProgressSaving(false)).ok; } catch { /* Shown below. */ }
    if (ok) {
      // They have made their choice, so do not offer again after each check-in.
      setOfferDeclined(true);
      heading.current?.focus();
    }
    setMessage(ok ? "Progress saving is off." : "Couldn’t turn off saving. Please try again.");
    setBusy(false);
  }

  async function deleteAll() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    let ok = false;
    try { ok = (await deleteAllProgress()).ok; } catch { /* Shown below. */ }
    if (ok) {
      dialog.current?.close();
      setMessage("All your progress has been deleted.");
      heading.current?.focus();
    }
    setFailed(!ok);
    setBusy(false);
  }

  return <section id="your-data" className="surface content-panel progress-data">
    <h2 ref={heading} tabIndex={-1}>Your data, your choice</h2>
    <p>{saving
      ? "Unstuck is saving your check-ins, finished exercises, work use and ratings. Turning this off keeps your past entries until you delete them."
      : "Progress saving is off, so no new check-ins or exercises are recorded. Your past entries stay until you delete them."} <Link href="/privacy-policy">Read the Privacy Policy</Link></p>
    <div className="panel-actions">
      {saving && <button type="button" className="action-secondary" aria-disabled={busy} onClick={turnOff}>Turn off progress saving</button>}
      {hasEntries && <button type="button" className="action-secondary danger" onClick={() => { setFailed(false); setMessage(""); dialog.current?.showModal(); }}>Delete all my progress</button>}
    </div>
    <p role="status" className="muted">{message}</p>
    <dialog ref={dialog} className="account-dialog" aria-labelledby="delete-progress-title" onClick={event => { if (event.target === event.currentTarget && !busy) dialog.current?.close(); }}>
      <div className="account-dialog-content">
        <h2 id="delete-progress-title">Delete all your progress?</h2>
        <p>This removes every check-in, finished exercise, work use and rating from your account. It can’t be undone. Your saved kit isn’t affected.</p>
        {failed && <p role="alert">Couldn’t delete everything. Please try again.</p>}
        <div className="panel-actions">
          <button type="button" className="action-secondary" autoFocus onClick={() => dialog.current?.close()}>Keep my progress</button>
          <button type="button" className="action-secondary danger" aria-disabled={busy} onClick={deleteAll}>{busy ? "Deleting…" : "Delete everything"}</button>
        </div>
      </div>
    </dialog>
  </section>;
}
