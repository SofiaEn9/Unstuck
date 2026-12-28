import "server-only";

export const usersPerPage = 50;
type ProfileRow = { id: string; email: string; display_name: string; roles: string[]; created_at: string };
export type ManagedUser = ProfileRow & { subscribed: boolean };

async function readTable<T>(table: string, params: Record<string, string>) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new Error("The user database is not configured.");
 const endpoint = new URL(`/rest/v1/${table}`, url);
 for (const [name, value] of Object.entries(params)) endpoint.searchParams.set(name, value);
 const response = await fetch(endpoint, { headers: { apikey: key, Prefer: "count=exact" }, cache: "no-store", redirect: "error" });
 if (!response.ok) throw new Error(`Reading ${table} failed with status ${response.status}.`);
 return { rows: await response.json() as T[], total: Number(response.headers.get("content-range")?.split("/")[1] ?? NaN) };
}

// Uses the secret key, so callers must confirm the visitor is an admin first.
export async function listUsers(page: number, query: string) {
 const params: Record<string, string> = {
  select: "id,email,display_name,roles,created_at", order: "created_at.desc,id.asc",
  limit: String(usersPerPage), offset: String((page - 1) * usersPerPage),
 };
 if (query) {
  // Quote the PostgREST value and escape LIKE wildcards for literal searches.
  const pattern = JSON.stringify(`%${query.replace(/[\\%_*]/g, "\\$&")}%`);
  params.or = `(display_name.ilike.${pattern},email.ilike.${pattern})`;
 }
 const { rows, total } = await readTable<ProfileRow>("profiles", params);
 const emails = rows.map(row => row.email.trim().toLowerCase());
 // The newsletter list is the source of truth for subscriptions.
 const subscribers = emails.length
  ? (await readTable<{ email: string }>("newsletter_subscribers", { select: "email", email: `in.(${emails.map(email => JSON.stringify(email)).join(",")})` })).rows
  : [];
 const subscribed = new Set(subscribers.map(row => row.email));
 return {
  users: rows.map((row, index): ManagedUser => ({ ...row, subscribed: subscribed.has(emails[index]) })),
  total: Number.isFinite(total) ? total : rows.length,
 };
}
