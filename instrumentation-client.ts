import * as Sentry from "@sentry/nextjs";
import { sentryDsn, sentryOptions } from "./lib/sentry-options";

// These send a message on every visit, or the visitor's language and time zone.
const unused = ["BrowserSession", "CultureContext"];

if (sentryDsn) {
  Sentry.init({
    ...sentryOptions,
    integrations: defaults => defaults.filter(({ name }) => !unused.includes(name)),
  });
}
