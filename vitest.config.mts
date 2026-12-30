import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));

// Dates are tested in one time zone, so results do not depend on the computer.
process.env.TZ = "America/Mexico_City";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path("."),
      // Next.js supplies this package. It only stops server code reaching the browser.
      "server-only": path("tests/support/empty.ts"),
    },
  },
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    projects: [
      { extends: true, test: { name: "unit", environment: "jsdom", include: ["tests/unit/**/*.test.{ts,tsx}"], setupFiles: ["tests/support/browser-setup.ts"] } },
      { extends: true, test: { name: "integration", environment: "node", include: ["tests/integration/**/*.test.{ts,tsx}"], setupFiles: ["tests/support/server-setup.ts"] } },
      { extends: true, test: { name: "database", environment: "node", include: ["tests/database/**/*.test.ts"], testTimeout: 30_000, hookTimeout: 60_000 } },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      // Every source file counts, including files no test opens.
      include: ["app/**/*.{ts,tsx}", "lib/**/*.ts", "proxy.ts"],
      // Near-identical one-line files that only draw social media pictures.
      exclude: ["app/**/opengraph-image.tsx", "app/**/twitter-image.tsx"],
      // `npm run test:coverage` fails if coverage drops below this.
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
