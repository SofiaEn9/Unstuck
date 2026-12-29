import { headers } from "next/headers";
import { createClient, getLogin } from "../../lib/supabase/server";
import { countryAllowsHelper, countryHeader } from "./helper-region";

// The helper is for logged-in users, and is off when there is no Gemini key.
const helperIsOn = () => Boolean(process.env.GEMINI_API_KEY);

export async function helperAllowedHere() {
  return countryAllowsHelper((await headers()).get(countryHeader), process.env.NODE_ENV === "development");
}

// For showing the AI features on a page.
export async function canSeeHelper() {
  return helperIsOn() && await helperAllowedHere() && Boolean(await getLogin());
}

// For answering a message. This also notices a login that was ended elsewhere.
export async function canUseHelper() {
  if (!helperIsOn()) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return Boolean(user);
}
