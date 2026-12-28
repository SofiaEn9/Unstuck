import type { Headspace, Helped, PracticeKind } from "./progress-model";

export type CheckInRecord = { id: string; headspace: Headspace; recommended_id: string | null; occurred_on: string; created_at: string };
export type PracticeRecord = { id: string; toolkit_id: string | null; kind: PracticeKind; helped: Helped | null; occurred_on: string; created_at: string };

export const ratingsNeeded = 3;
export const daysToPractise = 3;
export const workUsesNeeded = 2;
export type Stage = "exploring" | "practising" | "toolkit";

const helpful = (entry: PracticeRecord) => entry.helped === "yes" || entry.helped === "a_little";

export function monthSummary(month: string, checkIns: CheckInRecord[], practice: PracticeRecord[]) {
  const inMonth = (entry: { occurred_on: string }) => entry.occurred_on.startsWith(month + "-");
  const practised = practice.filter(inMonth);
  return {
    checkIns: checkIns.filter(inMonth).length,
    exercises: practised.filter(entry => entry.kind === "exercise").length,
    workUses: practised.filter(entry => entry.kind === "at_work").length,
  };
}

// "2026-12" plus or minus a number of months.
export function shiftMonth(month: string, by: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

// Dates in the month, and how many empty cells come first in a Monday-first week.
export function monthDays(month: string) {
  const [year, number] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return {
    offset: (new Date(Date.UTC(year, number - 1, 1)).getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`),
  };
}

export type ToolkitProgress = {
  toolkitId: string;
  stage: Stage;
  rated: number;
  helped: number;
  daysLeft: number;
  workUsesLeft: number;
};

export function toolkitProgress(practice: PracticeRecord[]): ToolkitProgress[] {
  const groups = new Map<string, PracticeRecord[]>();
  for (const entry of practice) {
    // The toolkit is empty when it has since been removed from the site.
    if (entry.toolkit_id) groups.set(entry.toolkit_id, [...(groups.get(entry.toolkit_id) ?? []), entry]);
  }
  return [...groups].map(([toolkitId, entries]) => {
    const days = new Set(entries.filter(entry => entry.kind === "exercise").map(entry => entry.occurred_on)).size;
    const workUses = entries.filter(entry => entry.kind === "at_work" && helpful(entry)).length;
    return {
      toolkitId,
      stage: workUses >= workUsesNeeded ? "toolkit" : days >= daysToPractise ? "practising" : "exploring",
      rated: entries.filter(entry => entry.helped).length,
      helped: entries.filter(helpful).length,
      daysLeft: Math.max(0, daysToPractise - days),
      workUsesLeft: Math.max(0, workUsesNeeded - workUses),
    };
  });
}
