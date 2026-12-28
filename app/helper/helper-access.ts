import { createClient, getLogin } from "../../lib/supabase/server";

// The helper is for logged-in users, and is off when there is no Gemini key.
const helperIsOn = () => Boolean(process.env.GEMINI_API_KEY);

// For showing the helper on the page.
export async function canSeeHelper() {
  return helperIsOn() && Boolean(await getLogin());
}

// For answering a message. This also notices a login that was ended elsewhere.
export async function canUseHelper() {
  if (!helperIsOn()) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return Boolean(user);
}
