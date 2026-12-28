import "server-only";
import { createClient } from "../lib/supabase/server";

// The role comes from the signed-in user's own profile, which users cannot change.
export async function isCurrentUserAdmin() {
 const supabase = await createClient();
 const { data: { user } } = await supabase.auth.getUser();
 if (!user) return false;
 const { data } = await supabase.from("profiles").select("roles").eq("id", user.id).maybeSingle();
 return data?.roles?.includes("admin") ?? false;
}

// Temporary local development access. Replace with real authorization before deployment.
export function localAdminAccess(request: Request) {
 const host = request.headers.get("host");
 return process.env.NODE_ENV === "development" && Boolean(host && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host));
}

export function sameOrigin(request: Request) {
 const origin = request.headers.get("origin");
 const host = request.headers.get("host");
 if (!origin || !host) return false;
 try { return new URL(origin).host === host; } catch { return false; }
}
