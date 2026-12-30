import "server-only";

// Calls a database function that only the server's secret key may use.
export async function callServerFunction(name: string, body: object): Promise<boolean> {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new Error("Supabase is not configured.");
 const response = await fetch(new URL(`/rest/v1/rpc/${name}`, url), {
  method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
  body: JSON.stringify(body), cache: "no-store", redirect: "error",
 });
 if (!response.ok) throw new Error(`Database function ${name} failed with status ${response.status}.`);
 return await response.json() === true;
}
