"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useProfileDetails } from "../settings/profile-context";
import { setProgressSaving } from "./actions";
import { offerDeclined, setOfferDeclined } from "./offer-choice";
import type { SaveResult } from "./progress-model";

type Status = "idle" | "saving" | "saved" | "signed-out" | "off" | "declined" | "error";

const offOrDeclined = (): Status => offerDeclined() ? "declined" : "off";

export function useSaveProgress() {
  const profile = useProfileDetails();
  const [status, setStatus] = useState<Status>("idle");
  const [entryId, setEntryId] = useState<string | null>(null);
  const task = useRef<(() => Promise<SaveResult>) | null>(null);
  // Ignore an answer that arrives after the user has started over.
  const attempt = useRef(0);

  async function run(turnOn: boolean) {
    const save = task.current;
    if (!save) return;
    const current = ++attempt.current;
    setStatus("saving");
    let next: Status = "error";
    try {
      let result = turnOn ? await setProgressSaving(true) : await save();
      if (turnOn && result.ok) {
        setOfferDeclined(false);
        result = await save();
      }
      if (current !== attempt.current) return;
      if (result.ok) setEntryId(result.id);
      next = result.ok ? "saved" : result.reason === "off" ? offOrDeclined() : result.reason;
    } catch {
      if (current !== attempt.current) return;
    }
    setStatus(next);
  }

  return {
    status,
    entryId,
    save(save: () => Promise<SaveResult>) {
      task.current = save;
      if (!profile) setStatus("signed-out");
      else if (!profile.saveProgress) setStatus(offOrDeclined());
      else void run(false);
    },
    turnOn: () => void run(true),
    decline() {
      setOfferDeclined(true);
      setStatus("declined");
    },
    retry: () => void run(false),
    reset() {
      attempt.current++;
      task.current = null;
      setEntryId(null);
      setStatus("idle");
    },
  };
}

export function SaveProgressStatus({ progress }: { progress: ReturnType<typeof useSaveProgress> }) {
  const { status, turnOn, decline, retry } = progress;
  return <div className="save-progress">
    <p role="status" className="muted">
      {status === "saving" && "Saving…"}
      {status === "saved" && <>Saved privately to <Link href="/progress">your progress</Link>.</>}
      {status === "signed-out" && "This wasn’t saved. Log in from the top of the page to keep track of what helps you."}
      {status === "declined" && <>This wasn’t saved. You can turn on saving in <Link href="/progress">My progress</Link>.</>}
      {status === "error" && "Couldn’t save this to your progress."}
    </p>
    {status === "error" && <button type="button" className="action-secondary" onClick={retry}>Try again</button>}
    {status === "off" && <div className="save-progress-offer">
      <p><strong>Keep track of what helps you?</strong> Unstuck can save this and your future check-ins, finished exercises and ratings to your account. Your written reflections aren’t saved. You can turn this off or delete entries at any time. <Link href="/privacy-policy">Read the Privacy Policy</Link></p>
      <div className="panel-actions"><button type="button" className="action-secondary" onClick={turnOn}>Save my progress</button>
        <button type="button" className="text-button" onClick={decline}>Not now</button></div>
    </div>}
  </div>;
}
