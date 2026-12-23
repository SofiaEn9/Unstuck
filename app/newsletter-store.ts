// This module is used only by the newsletter Route Handler.
export async function subscribeToNewsletter(firstName: string, email: string) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new Error("Supabase is not configured.");

 const endpoint = new URL("/rest/v1/newsletter_subscribers", url);
 endpoint.searchParams.set("on_conflict", "email");
 const response = await fetch(endpoint, {
  method: "POST",
  headers: {
   apikey: key,
   "Content-Type": "application/json",
   Prefer: "resolution=ignore-duplicates,return=minimal",
  },
  body: JSON.stringify({ first_name: firstName, email }),
  cache: "no-store",
  redirect: "error",
 });
 if (!response.ok) throw new Error(`Supabase request failed (${response.status}).`);
}
