"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import type { CheckInEntry, EntryType, Helped, PracticeEntry, SaveResult } from "./progress-model";
import { reportError } from "../../lib/report-error";

// The database also limits every action to the user's own entries, accepts only
// known values, and refuses new entries while saving is off.
type Client = Awaited<ReturnType<typeof createClient>>;
type WriteResult = { data: { id: string }[] | null; error: { code?: string } | null };

async function write(run: (supabase: Client, userId: string) => PromiseLike<WriteResult>): Promise<SaveResult> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, reason: "signed-out" };
    const { data, error } = await run(supabase, user.id);
    // 42501 is a refused entry, which here means saving is off.
    if (error?.code === "42501") return { ok: false, reason: "off" };
    // Only the code is reported, because the full message can include the entry.
    if (error) throw new Error(`Database error ${error.code}.`);
    if (!data?.length) return { ok: false, reason: "error" };
    return { ok: true, id: data[0].id };
  } catch (error) {
    reportError("Could not change saved progress", error);
    return { ok: false, reason: "error" };
  }
}

export async function setProgressSaving(on: boolean) {
  const result = await write((supabase, userId) =>
    supabase.from("profiles").update({ save_progress: on === true }).eq("id", userId).select("id"));
  if (result.ok) revalidatePath("/", "layout");
  return result;
}

export async function deleteEntry(type: EntryType, id: string) {
  const table = type === "check-in" ? "check_ins" : "practice_entries";
  const result = await write((supabase, userId) =>
    supabase.from(table).delete().eq("id", id).eq("user_id", userId).select("id"));
  if (result.ok) revalidatePath("/progress");
  return result;
}

export async function deleteAllProgress(): Promise<{ ok: boolean }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false };
    const results = await Promise.all([
      supabase.from("check_ins").delete().eq("user_id", user.id),
      supabase.from("practice_entries").delete().eq("user_id", user.id),
    ]);
    // Refresh even after a failure, because one of the two may have been deleted.
    revalidatePath("/progress");
    const failed = results.find(result => result.error);
    if (failed) throw new Error(`Database error ${failed.error?.code}.`);
    return { ok: true };
  } catch (error) {
    reportError("Could not delete saved progress", error);
    return { ok: false };
  }
}

export async function saveCheckIn(entry: CheckInEntry) {
  return write(supabase => supabase.from("check_ins").insert({
    headspace: entry.headspace,
    situation_id: entry.situationId,
    recommended_id: entry.recommendedId,
    minutes: entry.minutes,
    occurred_on: entry.date,
  }).select("id"));
}

export async function savePractice(entry: PracticeEntry) {
  return write(supabase => supabase.from("practice_entries").insert({
    toolkit_id: entry.toolkitId,
    kind: entry.kind,
    occurred_on: entry.date,
  }).select("id"));
}

export async function ratePractice(id: string, helped: Helped) {
  return write((supabase, userId) =>
    supabase.from("practice_entries").update({ helped }).eq("id", id).eq("user_id", userId).select("id"));
}
