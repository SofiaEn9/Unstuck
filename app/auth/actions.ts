"use server";

import { createClient } from "../../lib/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

// Returns the Google login address. The browser opens it, so a rejected call
// always means login could not start.
export async function signInWithGoogle() {
  const supabase = await createClient();
  const requestHeaders = await headers();

  const origin =
    requestHeaders.get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.url) {
    throw new Error("Google login did not return an address.");
  }

  return data.url;
}

export async function signOut() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }

  redirect("/");
}
