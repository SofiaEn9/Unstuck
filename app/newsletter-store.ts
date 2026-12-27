// Server-side newsletter storage.
export async function getNewsletterSubscription(email: string): Promise<boolean | null> {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) return null;
 try {
  const endpoint = new URL("/rest/v1/newsletter_subscribers", url);
  endpoint.searchParams.set("select", "email");
  endpoint.searchParams.set("email", `eq.${email.toLowerCase()}`);
  endpoint.searchParams.set("limit", "1");
  const response = await fetch(endpoint, {
   headers: { apikey: key }, cache: "no-store", redirect: "error",
  });
  if (!response.ok) return null;
  const rows: unknown = await response.json();
  return Array.isArray(rows) ? rows.length > 0 : null;
 } catch {
  return null;
 }
}

export async function unsubscribeFromNewsletter(email: string) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new Error("Newsletter storage is unavailable.");
 const endpoint = new URL("/rest/v1/newsletter_subscribers", url);
 endpoint.searchParams.set("email", `eq.${email.toLowerCase()}`);
 const response = await fetch(endpoint, {
  method: "DELETE",
  headers: { apikey: key },
  cache: "no-store",
  redirect: "error",
 });
 if (!response.ok) throw new Error("Could not unsubscribe.");
}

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
