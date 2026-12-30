// Server-side newsletter storage.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { absoluteUrl } from "./seo";
import { callServerFunction } from "./server-rpc";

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

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Nobody is subscribed until the owner of the address opens the emailed link.
export async function requestNewsletterSubscription(firstName: string, email: string) {
 const apiKey = process.env.RESEND_API_KEY;
 if (!apiKey) throw new Error("RESEND_API_KEY is not set.");
 const token = randomBytes(32).toString("base64url");
 const needsEmail = await callServerFunction("request_newsletter_confirmation", {
  p_email: email, p_first_name: firstName, p_token_hash: hashToken(token),
 });
 if (!needsEmail) return;
 const link = absoluteUrl(`/newsletter/confirm?token=${token}`);
 // The typed name is left out, because the person who typed it may not own this address.
 const response = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
  body: JSON.stringify({
   from: process.env.NEWSLETTER_FROM || "Unstuck <hello@unstuck-at-work.lat>",
   to: [email],
   subject: "Confirm your Unstuck newsletter subscription",
   text: `Someone asked to subscribe this address to the Unstuck newsletter.\n\nTo confirm, open this link within 24 hours:\n${link}\n\nIf this wasn’t you, ignore this email and you won’t be subscribed.`,
   html: `<p>Someone asked to subscribe this address to the Unstuck newsletter.</p><p><a href="${link}">Confirm your subscription</a></p><p>The link works for 24 hours. If this wasn’t you, ignore this email and you won’t be subscribed.</p>`,
  }),
  cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000),
 });
 if (!response.ok) throw new Error(`Resend request failed (${response.status}).`);
}

export async function confirmNewsletterSubscription(token: string) {
 if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
 return callServerFunction("confirm_newsletter", { p_token_hash: hashToken(token) });
}
