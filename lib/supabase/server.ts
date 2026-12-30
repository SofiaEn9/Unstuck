import { createServerClient } from "@supabase/ssr";
import { cookieOptions } from "./cookie-options";
import { cookies } from "next/headers";
import { cache } from "react";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions,
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Components cannot write cookies.
            // The proxy will handle session refresh.
          }
        },
      },
    },
  );
}

// Who is logged in, for showing pages. The login is verified here on the server,
// without a request to Supabase each time, and shared by everything on the page.
// Use auth.getUser() for admin access and for saving, because it also notices
// a login that was ended elsewhere.
export const getLogin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ?? null;
});
