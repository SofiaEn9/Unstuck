import "server-only";
import type { createClient } from "../../lib/supabase/server";
import type { CheckInRecord, PracticeRecord } from "./progress-summary";

const pageSize = 1000;
type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

// The database returns a limited number of rows at a time, so read every page.
async function readAll<T>(readPage: (from: number, to: number) => Page<T>) {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await readPage(rows.length, rows.length + pageSize - 1);
    if (error || !data) throw new Error("Could not load progress.");
    rows.push(...data);
    if (data.length < pageSize) return rows;
  }
}

// Uses the visitor's own login. Database rules return only their entries.
export async function loadProgress(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const [checkIns, practice] = await Promise.all([
    readAll<CheckInRecord>((from, to) => supabase.from("check_ins")
      .select("id, headspace, recommended_id, occurred_on, created_at").eq("user_id", userId)
      .order("created_at").order("id").range(from, to)),
    readAll<PracticeRecord>((from, to) => supabase.from("practice_entries")
      .select("id, toolkit_id, kind, helped, occurred_on, created_at").eq("user_id", userId)
      .order("created_at").order("id").range(from, to)),
  ]);
  return { checkIns, practice };
}
