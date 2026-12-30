import * as Sentry from "@sentry/nextjs";
import { sentryDsn, sentryOptions } from "./lib/sentry-options";

if (sentryDsn) {
  Sentry.init({
    ...sentryOptions,
    // Without this, Sentry also receives a count of all requests, even when nothing is wrong.
    integrations: defaults => [
      ...defaults.filter(({ name }) => name !== "ProcessSession" && name !== "Http"),
      Sentry.httpIntegration({ sessions: false, disableIncomingRequestSpans: true }),
    ],
  });
}
