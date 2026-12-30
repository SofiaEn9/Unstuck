"use server";

import { refresh } from "next/cache";
import { isCurrentUserAdmin } from "../../admin-access";
import { isFeedbackStatus } from "../../feedback-model";
import { deleteFeedback, setFeedbackStatus } from "../../feedback-store";
import { reportError } from "../../../lib/report-error";

async function change(id: string, run: () => Promise<void>): Promise<{ ok: boolean }> {
 try {
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !(await isCurrentUserAdmin())) return { ok: false };
  await run();
 } catch (error) {
  reportError("Could not change feedback", error);
  return { ok: false };
 }
 refresh();
 return { ok: true };
}

export async function changeFeedbackStatus(id: string, status: string) {
 if (!isFeedbackStatus(status)) return { ok: false };
 return change(id, () => setFeedbackStatus(id, status));
}

export async function removeFeedback(id: string) {
 return change(id, () => deleteFeedback(id));
}
