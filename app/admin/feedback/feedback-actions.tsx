"use client";

import { useState, useTransition } from "react";
import type { FeedbackStatus } from "../../feedback-model";
import { changeFeedbackStatus, removeFeedback } from "./actions";

export function FeedbackActions({ id, status }: { id: string; status: FeedbackStatus }) {
 const [busy, startTransition] = useTransition();
 const [confirming, setConfirming] = useState(false);
 const [failed, setFailed] = useState(false);

 function run(action: () => Promise<{ ok: boolean }>) {
  startTransition(async () => {
   const { ok } = await action().catch(() => ({ ok: false }));
   startTransition(() => { setFailed(!ok); setConfirming(false); });
  });
 }

 return <div className="admin-row-actions">
  {confirming ? <>
   <span>Delete permanently?</span>
   <button type="button" className="text-button admin-delete" disabled={busy} onClick={() => run(() => removeFeedback(id))}>Confirm deletion</button>
   <button type="button" className="text-button" autoFocus disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
  </> : <>
   <button type="button" className="text-button" disabled={busy} onClick={() => run(() => changeFeedbackStatus(id, status === "new" ? "reviewed" : "new"))}>{status === "new" ? "Mark as reviewed" : "Mark as new"}</button>
   <button type="button" className="text-button admin-delete" disabled={busy} onClick={() => setConfirming(true)}>Delete</button>
  </>}
  {failed && <span className="admin-delete" role="alert">Couldn’t save this change. Please try again.</span>}
 </div>;
}
