import { afterEach, beforeEach, vi } from "vitest";
import { practiceExamples } from "../../app/practice-examples";
import { tools } from "../../app/toolkit-data";
import { createFakeSupabase, publishableKey, secretKey, toolkitTables } from "./fake-supabase.mjs";

type FakeSupabase = ReturnType<typeof createFakeSupabase>;
type Answer = (request: Request) => Response | Promise<Response>;

// What each test can change or look at. It starts clean every time.
export const server = {
  supabase: undefined as unknown as FakeSupabase,
  cookies: new Map<string, string>(),
  headers: new Headers(),
  resend: undefined as unknown as Answer,
  gemini: undefined as unknown as Answer,
  sent: [] as { host: string; body: Record<string, unknown> }[],
};
export function logIn(options: Partial<Parameters<FakeSupabase["addUser"]>[0]> = {}) {
  const added = server.supabase.addUser({ email: "ada@example.com", ...options });
  server.cookies.set(added.cookie.name, added.cookie.value);
  return added.user;
}

export class RedirectError extends Error { constructor(readonly to: string) { super("Redirect to " + to); } }
export class NotFoundError extends Error {}

// The parts of Next.js that only work inside a running Next.js server.
vi.mock("next/headers", () => ({
  cookies: async () => ({
    getAll: () => [...server.cookies].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => { if (value) server.cookies.set(name, value); else server.cookies.delete(name); },
  }),
  headers: async () => server.headers,
}));
vi.mock("next/cache", () => ({ unstable_cache: (run: unknown) => run, revalidateTag: vi.fn(), revalidatePath: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/", unstable_rethrow: () => {},
  redirect: (to: string) => { throw new RedirectError(to); }, notFound: () => { throw new NotFoundError(); },
}));

beforeEach(() => {
  server.supabase = createFakeSupabase(toolkitTables(tools, practiceExamples));
  server.cookies.clear();
  server.headers = new Headers({ "x-vercel-ip-country": "MX" });
  server.sent.length = 0;
  server.resend = () => Response.json({ id: "email" });
  server.gemini = () => { throw new Error("This test did not expect a call to Gemini."); };
  vi.stubEnv("SUPABASE_URL", "http://127.0.0.1:54999");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54999");
  vi.stubEnv("SUPABASE_SECRET_KEY", secretKey);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
  vi.stubEnv("RESEND_API_KEY", "test-resend-key");
  vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const { host } = new URL(request.url);
    if (host === "127.0.0.1:54999") return server.supabase.handle(request);
    const answer = { "api.resend.com": server.resend, "generativelanguage.googleapis.com": server.gemini }[host];
    if (!answer) throw new Error("Unexpected request to " + host);
    server.sent.push({ host, body: await request.clone().json() });
    return answer(request);
  });
  // The app logs handled problems. Tests check the answers instead.
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.clearAllMocks(); });

export const site = "https://unstuck.test";
export function send(path: string, body?: unknown, { method = "POST", origin = site, headers = {} }: { method?: string; origin?: string | null; headers?: Record<string, string> } = {}) {
  return new Request(site + path, {
    method, headers: { host: "unstuck.test", ...(origin ? { origin } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}
