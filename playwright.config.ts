import { defineConfig, devices } from "@playwright/test";
import { publishableKey, secretKey } from "./tests/support/fake-supabase.mjs";

const app = "http://127.0.0.1:3100", database = "http://127.0.0.1:54998";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: app,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Optional: use a browser that is already installed.
    launchOptions: { executablePath: process.env.TEST_BROWSER_PATH || undefined },
  },
  projects: [
    { name: "computer", use: devices["Desktop Chrome"], testIgnore: "phone.spec.ts" },
    { name: "phone", use: devices["Pixel 7"], testMatch: "phone.spec.ts" },
  ],
  webServer: [
    { command: "node tests/e2e/fake-database.mjs", url: database + "/test/ready", reuseExistingServer: false },
    {
      command: "npm run build && npm run start -- --hostname 127.0.0.1 --port 3100",
      url: app, timeout: 240_000, reuseExistingServer: false,
      // These replace anything in .env.local, so the tests can never reach the
      // real database, send email or call the AI.
      env: {
        SUPABASE_URL: database, NEXT_PUBLIC_SUPABASE_URL: database,
        SUPABASE_SECRET_KEY: secretKey, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publishableKey,
        RESEND_API_KEY: "not-a-real-key", GEMINI_API_KEY: "not-a-real-key", COFFEE_PAYMENT_LINK: "", NEXT_PUBLIC_SITE_URL: "", VERCEL_PROJECT_PRODUCTION_URL: "",
      },
    },
  ],
});
