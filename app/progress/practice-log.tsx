"use client";

import { useEffect, useRef, useState } from "react";
import { ratePractice, savePractice } from "./actions";
import { helpedOptions, localDate, type Helped, type PracticeKind } from "./progress-model";
import { SaveProgressStatus, useSaveProgress } from "./save-progress";

const copy = {
  exercise: { button: "Finish exercise", done: "Exercise finished.", again: "Do it again" },
  at_work: { button: "I used this at work", done: "Nice work putting this into practice.", again: "Record another time" },
};

export function PracticeLog({ toolkitId, kind, onRestart }: { toolkitId: string; kind: PracticeKind; onRestart?: () => void }) {
  const progress = useSaveProgress();
  const [finished, setFinished] = useState(false);
  const [helped, setHelped] = useState<Helped | null>(null);
  const [rating, setRating] = useState(false);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLParagraphElement>(null);
  const text = copy[kind];

  // The button that had focus is gone, so move focus to what replaced it.
  useEffect(() => { if (finished) heading.current?.focus(); }, [finished]);

  function finish() {
    const date = localDate();
    setFinished(true);
    progress.save(() => savePractice({ toolkitId, kind, date }));
  }

  async function rate(value: Helped) {
    if (!progress.entryId || rating) return;
    setRating(true);
    setMessage("");
    try {
      const result = await ratePractice(progress.entryId, value);
      if (result.ok) setHelped(value);
      setMessage(result.ok ? "Thanks, your answer is saved." : "Couldn’t save your answer. Please try again.");
    } catch {
      setMessage("Couldn’t save your answer. Please try again.");
    } finally {
      setRating(false);
    }
  }

  function restart() {
    progress.reset();
    setFinished(false);
    setHelped(null);
    setMessage("");
    onRestart?.();
  }

  if (!finished) return <div className="practice-log"><button type="button" className="action-primary" onClick={finish}>{text.button}</button></div>;

  return <div className="practice-log">
    <p ref={heading} tabIndex={-1} className="practice-done"><strong>{text.done}</strong></p>
    <SaveProgressStatus progress={progress}/>
    {progress.status === "saved" && <div role="group" aria-label="Did this help?" className="practice-rating">
      <span>Did this help?</span>
      {helpedOptions.map(option => <button key={option.value} type="button" className={"chip" + (helped === option.value ? " selected" : "")} aria-pressed={helped === option.value} aria-disabled={rating} onClick={() => rate(option.value)}>{option.label}</button>)}
    </div>}
    <p role="status" className="muted">{message}</p>
    {progress.status !== "saving" && !rating && <button type="button" className="text-button" onClick={restart}>{text.again}</button>}
  </div>;
}
