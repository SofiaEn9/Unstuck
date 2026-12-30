"use server";

import { createClient } from "../lib/supabase/server";
import type { SavedItem } from "./kit-store";
import { reportError } from "../lib/report-error";

// The database limits every action to the user's own items and known values.
export async function addSavedItems(items: SavedItem[]): Promise<{ ok: boolean }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false };
    const { error } = await supabase.from("saved_items").upsert(
      items.map(item => ({ toolkit_id: item.toolkitId, kind: item.kind })),
      { onConflict: "user_id,toolkit_id,kind", ignoreDuplicates: true },
    );
    // Only the code is reported, because the full message can include the item.
    if (error) throw new Error(`Database error ${error.code}.`);
    return { ok: true };
  } catch (error) {
    reportError("Could not change saved items", error);
    return { ok: false };
  }
}

export async function removeSavedItem(item: SavedItem): Promise<{ ok: boolean }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false };
    const { error } = await supabase.from("saved_items").delete()
      .eq("user_id", user.id).eq("toolkit_id", item.toolkitId).eq("kind", item.kind);
    // Only the code is reported, because the full message can include the item.
    if (error) throw new Error(`Database error ${error.code}.`);
    return { ok: true };
  } catch (error) {
    reportError("Could not change saved items", error);
    return { ok: false };
  }
}
