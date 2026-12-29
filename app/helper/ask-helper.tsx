"use client";

import Link from "next/link";
import "./helper.css";

// Sends one request to the AI helper. Problems come back as a message to show, and
// `tomorrow` is true when trying again today will not help.
export async function askHelper<T extends { kind: string }>(feature: "check-in" | "to-do", body: object): Promise<{ reply: T } | { error: string; tomorrow: boolean }> {
  try {
    const response = await fetch("/api/helper/" + feature, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => null);
    return response.ok && result?.kind ? { reply: result } : { error: result?.error ?? "The AI helper couldn’t answer.", tomorrow: result?.tomorrow === true };
  } catch {
    return { error: "Couldn’t connect to the AI helper.", tomorrow: false };
  }
}

export function HelperNote({ id, sent }: { id: string; sent: string }) {
  return <p className="helper-note" id={id}>For ages 18 and over. {sent} to Google’s Gemini AI, where people may read what you send, so please leave out names and private or confidential details. AI can make mistakes. <Link href="/privacy-policy#ai-helper">How this is handled</Link></p>;
}
