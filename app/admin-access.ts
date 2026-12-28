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

export function sameOrigin(request: Request) {
 const origin = request.headers.get("origin");
 const host = request.headers.get("host");
 if (!origin || !host) return false;
 try { return new URL(origin).host === host; } catch { return false; }
}
