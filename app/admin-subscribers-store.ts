import "server-only";

export type Subscriber = { email: string; first_name: string; subscribed_at: string };
export type SubscriberFilters = { query: string; period: "all" | "7" | "30" | "90" };
export class SubscriberStoreError extends Error {
 constructor(public status: number) { super("Subscriber database request failed."); }
}

async function requestTable(method: string, params: Record<string, string> = {}, body?: object) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new SubscriberStoreError(503);
 const endpoint = new URL("/rest/v1/newsletter_subscribers", url);
 for (const [name, value] of Object.entries(params)) endpoint.searchParams.set(name, value);
 const response = await fetch(endpoint, {
  method, headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=representation,count=exact" },
  body: body ? JSON.stringify(body) : undefined, cache: "no-store", redirect: "error",
 });
 if (!response.ok) throw new SubscriberStoreError(response.status === 409 ? 409 : 502);
 return { rows: await response.json() as Subscriber[], range: response.headers.get("content-range") };
}

export async function listSubscribers(page: number, filters: SubscriberFilters = { query: "", period: "all" }) {
 const params: Record<string, string> = { select: "email,first_name,subscribed_at", order: "subscribed_at.desc,email.asc", limit: "50", offset: String((page - 1) * 50) };
 if (filters.query) {
  // Quote the PostgREST value and escape LIKE wildcards for literal searches.
  const pattern = JSON.stringify(`%${filters.query.replace(/[\\%_*]/g, "\\$&")}%`);
  params.or = `(first_name.ilike.${pattern},email.ilike.${pattern})`;
 }
 if (filters.period !== "all") params.subscribed_at = `gte.${new Date(Date.now() - Number(filters.period) * 86400000).toISOString()}`;
 const { rows, range } = await requestTable("GET", params);
 const total = Number(range?.split("/")[1] ?? NaN);
 return { subscribers: rows, total: Number.isFinite(total) ? total : rows.length };
}

export async function changeSubscriber(method: "POST" | "PATCH" | "DELETE", originalEmail?: string, values?: { email: string; first_name: string }) {
 const { rows } = await requestTable(method, originalEmail ? { email: `eq.${originalEmail}` } : {}, values);
 if (!rows.length) throw new SubscriberStoreError(404);
}
