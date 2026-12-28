"use server";

import { createClient } from "../lib/supabase/server";
import type { SavedItem } from "./kit-store";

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
    return { ok: !error };
  } catch {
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
    return { ok: !error };
  } catch {
    return { ok: false };
  }
}
