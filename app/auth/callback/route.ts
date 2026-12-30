import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";
import { reportError } from "../../../lib/report-error";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const oauthError = searchParams.get("error");
  const oauthErrorDescription = searchParams.get("error_description");

  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (oauthError) {
    console.error("Google OAuth error:", {
      error: oauthError,
      description: oauthErrorDescription,
    });
  }

  if (!code) {
    console.error("OAuth callback received without an authorization code.");
    return NextResponse.redirect(`${origin}/?authError=callback`);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    reportError("Could not complete a login", error);
    return NextResponse.redirect(`${origin}/?authError=callback`);
  }

  return NextResponse.redirect(`${origin}${safeNext}`);
}
