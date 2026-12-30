"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import { reportError } from "../../lib/report-error";

export async function updateDisplayName(value: string) {
  const displayName = typeof value === "string" ? value.trim() : "";
  if (!displayName || displayName.length > 100) {
    return { ok: false, message: "Enter a name of up to 100 characters." };
  }
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false, message: "Please log in to update your name." };
    // Database rules also limit this to the user's own profile.
    const { data, error } = await supabase
      .from("profiles")
      .update({ display_name: displayName })
      .eq("id", user.id)
      .select("id");
    // Only the code is reported, because the full message can include the name.
    if (error) throw new Error(`Database error ${error.code}.`);
    if (!data?.length) return { ok: false, message: "Could not save your name. Please try again." };
    revalidatePath("/", "layout");
    return { ok: true, message: "Name saved to your profile." };
  } catch (error) {
    reportError("Could not save a display name", error);
    return { ok: false, message: "Could not save your name. Please try again." };
  }
}
