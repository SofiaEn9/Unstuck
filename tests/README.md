# Tests

| Command | What it does |
| --- | --- |
| `npm test` | Unit, integration and database tests |
| `npm run test:watch` | The same, again after each change |
| `npm run test:coverage` | The same, and fails below 70% coverage. Open `coverage/index.html` for details |
| `npm run test:e2e` | Builds the site and uses it in a real browser. First time: `npx playwright install chromium` |

- `unit`: rules and components on their own.
- `integration`: pages, API routes and server actions, with a stand-in for Supabase (`support/fake-supabase.mjs`).
- `database`: the real files in `supabase/migrations`, in a temporary Postgres.
- `e2e`: whole journeys through the built site.

No test contacts the real Supabase project, Resend, Google or Gemini.
Needs Node.js 22.22.2 or later in version 22, or 24.15 or later.

GitHub runs all of these on every pull request (`.github/workflows/tests.yml`).
