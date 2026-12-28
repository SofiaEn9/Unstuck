"use client";

import { useState } from "react";
import { useProfileDetails } from "../settings/profile-context";
import { setProgressSaving } from "./actions";
import { setOfferDeclined } from "./offer-choice";

export function TurnOnProgress() {
  const saving = useProfileDetails()?.saveProgress;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (saving) return null;

  async function turnOn() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const { ok } = await setProgressSaving(true);
      if (ok) setOfferDeclined(false);
      setFailed(!ok);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return <section className="surface content-panel progress-message">
    <h2>Progress saving is off</h2>
    <p>Turn it on to save your future check-ins, finished exercises and ratings to your account. Your written reflections aren’t saved.</p>
    <button type="button" className="action-primary" aria-disabled={busy} onClick={turnOn}>{busy ? "Turning on…" : "Save my progress"}</button>
    {failed && <p role="alert">Couldn’t turn on saving. Please try again.</p>}
  </section>;
}
