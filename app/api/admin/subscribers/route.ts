import { isCurrentUserAdmin, sameOrigin } from "../../../admin-access";
import { changeSubscriber, listSubscribers, SubscriberStoreError, type SubscriberFilters } from "../../../admin-subscribers-store";
import { reportError } from "../../../../lib/report-error";

const noStore = { "Cache-Control": "no-store" };
function failure(error: unknown) {
 const status = error instanceof SubscriberStoreError ? error.status : 500;
 if (status >= 500) reportError("Could not manage subscribers", error);
 const message = status === 409 ? "A subscriber with that email already exists." : status === 404 ? "Subscriber not found." : "Couldn’t access the subscriber database. Check the server configuration and database permissions.";
 return Response.json({ error: message }, { status, headers: noStore });
}
function denied() { return Response.json({ error: "Log in with an admin account to manage subscribers." }, { status: 403, headers: noStore }); }
function emailValue(value: unknown) {
 const email = typeof value === "string" ? value.trim().toLowerCase() : "";
 return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "";
}

export async function GET(request: Request) {
 if (!(await isCurrentUserAdmin())) return denied();
 const params = new URL(request.url).searchParams;
 const page = Number(params.get("page") || "1");
 if (!Number.isSafeInteger(page) || page < 1 || page > 1000000) return Response.json({ error: "Invalid page." }, { status: 400 });
 const query = (params.get("q") ?? "").trim();
 const period = params.get("period") ?? "all";
 if (query.length > 100 || /[\x00-\x1f\x7f]/.test(query) || !["all", "7", "30", "90"].includes(period)) return Response.json({ error: "Invalid filters." }, { status: 400 });
 try { return Response.json(await listSubscribers(page, { query, period: period as SubscriberFilters["period"] }), { headers: noStore }); } catch (error) { return failure(error); }
}

async function mutate(request: Request, method: "POST" | "PATCH" | "DELETE") {
 if (!sameOrigin(request)) return Response.json({ error: "Forbidden." }, { status: 403 });
 if (!(await isCurrentUserAdmin())) return denied();
 let body: Record<string, unknown>;
 try {
  const parsed: unknown = await request.json();
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
  body = parsed as Record<string, unknown>;
 } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
 const originalEmail = method === "POST" ? undefined : emailValue(body.originalEmail);
 const email = emailValue(body.email);
 const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
 if ((method !== "POST" && !originalEmail) || (method !== "DELETE" && (!email || !firstName || firstName.length > 80))) {
  return Response.json({ error: "Enter a first name and a valid email address." }, { status: 400 });
 }
 try {
  await changeSubscriber(method, originalEmail, method === "DELETE" ? undefined : { email, first_name: firstName });
  return Response.json({ ok: true }, { headers: noStore });
 } catch (error) { return failure(error); }
}
export async function POST(request: Request) { return mutate(request, "POST"); }
export async function PATCH(request: Request) { return mutate(request, "PATCH"); }
export async function DELETE(request: Request) { return mutate(request, "DELETE"); }
