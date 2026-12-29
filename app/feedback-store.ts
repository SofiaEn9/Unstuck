import "server-only";
import type { FeedbackKind, FeedbackStatus } from "./feedback-model";

export const feedbackPerPage = 50;
type NewFeedback = { toolkit_id: string; toolkit_title: string; kind: FeedbackKind; message: string; email: string | null };
export type Feedback = NewFeedback & { id: string; status: FeedbackStatus; created_at: string };

async function requestTable(method: string, params: Record<string, string>, prefer: string, body?: object) {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new Error("The feedback database is not configured.");
 const endpoint = new URL("/rest/v1/toolkit_feedback", url);
 for (const [name, value] of Object.entries(params)) endpoint.searchParams.set(name, value);
 const response = await fetch(endpoint, {
  method, headers: { apikey: key, "Content-Type": "application/json", Prefer: prefer },
  body: body ? JSON.stringify(body) : undefined, cache: "no-store", redirect: "error",
 });
 if (!response.ok) throw new Error(`Feedback request failed with status ${response.status}.`);
 return response;
}

export async function addFeedback(feedback: NewFeedback) {
 await requestTable("POST", {}, "return=minimal", feedback);
}

// These use the secret key, so callers must confirm the visitor is an admin first.
export async function listFeedback(page: number, filters: { kind?: FeedbackKind; status?: FeedbackStatus }) {
 const params: Record<string, string> = {
  select: "*", order: "created_at.desc,id.asc",
  limit: String(feedbackPerPage), offset: String((page - 1) * feedbackPerPage),
 };
 if (filters.kind) params.kind = `eq.${filters.kind}`;
 if (filters.status) params.status = `eq.${filters.status}`;
 const response = await requestTable("GET", params, "count=exact");
 const entries = await response.json() as Feedback[];
 const total = Number(response.headers.get("content-range")?.split("/")[1] ?? NaN);
 return { entries, total: Number.isFinite(total) ? total : entries.length };
}

export async function setFeedbackStatus(id: string, status: FeedbackStatus) {
 await requestTable("PATCH", { id: `eq.${id}` }, "return=minimal", { status });
}

export async function deleteFeedback(id: string) {
 await requestTable("DELETE", { id: `eq.${id}` }, "return=minimal");
}
