"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";
import { unsubscribeFromNewsletter } from "../newsletter-store";
import { reportError } from "../../lib/report-error";

export async function unsubscribeFromProfile() {
 try {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, message: "Please log in to update your subscription." };
  await unsubscribeFromNewsletter(user.email);
  revalidatePath("/", "layout");
  return { ok: true, message: "You have been unsubscribed from the newsletter." };
 } catch (error) {
  reportError("Could not unsubscribe", error);
  return { ok: false, message: "Could not unsubscribe. Please try again." };
 }
}
