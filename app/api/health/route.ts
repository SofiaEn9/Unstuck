export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

// Checked by UptimeRobot. Answers 200 when the site can read from Supabase and 503
// when it cannot. The pages cache toolkit content, so they can look fine for a while
// after the database has stopped. Anyone can open this, so it gives no details.
export async function GET() {
  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error("Supabase is not configured.");
    const endpoint = new URL("/rest/v1/toolkits?select=id&limit=1", url);
    const response = await fetch(endpoint, {
      headers: { apikey: key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Supabase answered with status ${response.status}.`);
    await response.json();
    return Response.json({ status: "ok" }, { headers });
  } catch (error) {
    // Not sent to Sentry: UptimeRobot already sends the alert.
    console.error("Health check failed:", error instanceof Error ? error.message : "unknown error");
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
}
