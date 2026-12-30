import "server-only";
import * as Sentry from "@sentry/nextjs";
import { after } from "next/server";

// For errors the app catches to show a friendly message. Sentry only sees uncaught
// errors by itself. Never put what someone wrote, or their email address, in the error.
export function reportError(problem: string, error: unknown) {
  console.error(`${problem}:`, error instanceof Error ? error.message : "unknown error");
  Sentry.captureException(error, { tags: { problem } });
  // Hosts such as Vercel may pause the server after the response, before the error is sent.
  after(() => Sentry.flush(2000));
}
