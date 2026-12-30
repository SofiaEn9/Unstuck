import type { Breadcrumb, ErrorEvent, ExhaustiveDataCollection } from "@sentry/nextjs";

// Not a secret: every visitor's browser uses this address to send errors.
// Without it, Sentry stays off.
export const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

// Page addresses can hold newsletter tokens, login codes and admin searches for names or emails.
const withoutQuery = (url: string) => url.split(/[?#]/)[0];

function cleanBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  // Clicks are left out because button names can show how someone feels. So are console messages.
  if (!["navigation", "fetch", "http"].includes(breadcrumb.category ?? "")) return null;
  const { url, from, to, method, status_code } = breadcrumb.data ?? {};
  // Next.js loads linked pages in advance, which would bury the useful steps.
  if (breadcrumb.category === "fetch" && method === "GET" && !String(url).includes("/api/")) return null;
  const data: Record<string, unknown> = { method, status_code };
  for (const [name, value] of Object.entries({ url, from, to })) {
    if (typeof value === "string") data[name] = withoutQuery(value);
  }
  return { type: breadcrumb.type, category: breadcrumb.category, level: breadcrumb.level, timestamp: breadcrumb.timestamp, data };
}

function cleanEvent(event: ErrorEvent): ErrorEvent {
  delete event.user;
  if (event.request) {
    const { url, method, headers } = event.request;
    const browser = headers?.["User-Agent"] ?? headers?.["user-agent"];
    event.request = { url: url && withoutQuery(url), method, headers: browser ? { "User-Agent": browser } : undefined };
  }
  const path = event.contexts?.nextjs?.request_path;
  if (typeof path === "string") event.contexts!.nextjs!.request_path = withoutQuery(path);
  for (const exception of event.exception?.values ?? []) {
    // These messages quote the text that could not be read, which can be what someone wrote.
    if (exception.type === "SyntaxError" && /JSON/.test(exception.value ?? "")) exception.value = "Invalid JSON";
  }
  return event;
}

// Shared by the browser and the server. Only errors are sent: no recordings, no
// performance data and nothing people write. The Privacy Policy describes this,
// so update it when changing what is collected.
export const sentryOptions = {
  dsn: sentryDsn,
  // Do not add tracking headers to requests to Supabase, Google or Resend.
  tracePropagationTargets: [],
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    hostName: false,
    stackFrameVariables: false,
    frameContextLines: 5,
  } satisfies ExhaustiveDataCollection,
  beforeBreadcrumb: cleanBreadcrumb,
  beforeSend: cleanEvent,
};
