export type Headspace = "steady" | "scattered" | "tense" | "low" | "restless";
export type PracticeKind = "exercise" | "at_work";
export type Helped = "yes" | "a_little" | "not_today";
export type CheckInEntry = { headspace: Headspace; situationId: string; recommendedId: string; minutes: number; date: string };
export type PracticeEntry = { toolkitId: string; kind: PracticeKind; date: string };
export type EntryType = "check-in" | "practice";
export type SaveResult = { ok: true; id: string } | { ok: false; reason: "signed-out" | "off" | "error" };

export const helpedOptions: { value: Helped; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "a_little", label: "A little" },
  { value: "not_today", label: "Not today" },
];

// The user's own calendar day, which can differ from the server's.
export function localDate(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
