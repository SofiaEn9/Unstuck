"use server";

import { confirmNewsletterSubscription } from "../../newsletter-store";
import { reportError } from "../../../lib/report-error";

export type ConfirmState = "idle" | "confirmed" | "invalid" | "error";

export async function confirmSubscription(_state: ConfirmState, data: FormData): Promise<ConfirmState> {
 const token = data.get("token");
 if (typeof token !== "string") return "invalid";
 try {
  return await confirmNewsletterSubscription(token) ? "confirmed" : "invalid";
 } catch (error) {
  reportError("Could not confirm a subscription", error);
  return "error";
 }
}
