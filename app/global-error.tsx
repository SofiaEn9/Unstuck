"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import "./globals.css";
import "./dashboard.css";

// Shown when a page fails completely. It replaces the whole layout, including the header.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Errors with a digest come from the server, which has already reported them.
    if (!(error instanceof Error && "digest" in error)) Sentry.captureException(error);
  }, [error]);

  return <html lang="en">
    <body>
      <title>Something went wrong | Unstuck</title>
      <main className="site-width inner-page">
        <section className="center-hero compact-hero">
          <h1>Something went wrong</h1>
          <p>This page couldn’t load. Please try again in a moment.</p>
          <div className="hero-actions">
            <button className="action-primary" type="button" onClick={() => retry()}>Try again</button>
            {/* A full page load, because the app itself may have failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="action-secondary" href="/">Back to home</a>
          </div>
        </section>
      </main>
    </body>
  </html>;
}
