import "server-only";
import { createHmac } from "node:crypto";
import { callServerFunction } from "./server-rpc";

const hour = 3600;
const limits = {
 "newsletter-visitor": { limit: 5, seconds: hour },
 "newsletter-address": { limit: 3, seconds: 24 * hour },
 "feedback-visitor": { limit: 10, seconds: hour },
} as const;

// Vercel sets x-real-ip itself, so visitors cannot choose it. On another host,
// check which header is trustworthy. Without one, all visitors share a limit.
export function visitorAddress(request: Request) {
 return request.headers.get("x-real-ip")?.trim() || "unknown";
}

// Returns false when there have been too many requests. Only a keyed hash is stored.
export async function withinLimit(name: keyof typeof limits, value: string) {
 const secret = process.env.SUPABASE_SECRET_KEY;
 if (!secret) throw new Error("Supabase is not configured.");
 const hash = createHmac("sha256", secret).update(`${name}:${value}`).digest("hex");
 const { limit, seconds } = limits[name];
 return callServerFunction("use_rate_limit", { p_key: `${name}:${hash}`, p_limit: limit, p_window_seconds: seconds });
}
