"use server";

import { confirmNewsletterSubscription } from "../../newsletter-store";

export type ConfirmState = "idle" | "confirmed" | "invalid" | "error";

export async function confirmSubscription(_state: ConfirmState, data: FormData): Promise<ConfirmState> {
 const token = data.get("token");
 if (typeof token !== "string") return "invalid";
 try {
  return await confirmNewsletterSubscription(token) ? "confirmed" : "invalid";
 } catch (error) {
  console.error("Could not confirm a subscription:", error instanceof Error ? error.message : error);
  return "error";
 }
}
