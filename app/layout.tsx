import type { Metadata } from "next";
import "@fontsource-variable/albert-sans";
import "@fontsource-variable/commissioner";
import "@fontsource-variable/source-code-pro";
import "./globals.css";
import "./dashboard.css";
import "./admin-newsletter.css";
import "./tool-search.css";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { AmbientOrbs } from "./ambient-orbs";
import { NewsletterForm } from "./newsletter-form";
import { LiveAnnouncements } from "./live-announcements";
import { getToolkitContent } from "./toolkit-content";
import { ToolkitProvider } from "./toolkit-context";
import { createClient } from "../lib/supabase/server";
import { signInWithGoogle, signOut } from "./auth/actions";
import { ProfileProvider } from "./settings/profile-context";
import { getNewsletterSubscription } from "./newsletter-store";

export const metadata: Metadata = {
  title: "Unstuck | Workday Tools for Focus and Communication",
  description:
    "Find practical workday tools for focus, communication and wellbeing. Start a check-in or explore short guided exercises with Unstuck.",
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { tools } = await getToolkitContent();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fall back to the Google name if the profile cannot be loaded.
  const { data: profile } = user
    ? await supabase.from("profiles").select("display_name, roles").eq("id", user.id).maybeSingle()
    : { data: null };

  const rawName =
    profile?.display_name ??
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    user?.email?.split("@")[0];

  const account = user
    ? {
        name: typeof rawName === "string" ? rawName.trim() : undefined,
        firstName:
          typeof rawName === "string"
            ? rawName.trim().split(/\s+/)[0] || "Account"
            : "Account",
        email: user.email ?? undefined,
        isAdmin: profile?.roles?.includes("admin") ?? false,
      }
    : null;
  const subscribed = account?.email ? await getNewsletterSubscription(account.email) : null;
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <ProfileProvider profile={account ? { ...account, subscribed } : null}>
        <ToolkitProvider tools={tools}>
          <div className="site-shell">
            <AmbientOrbs />
            <SiteHeader
              account={account}
              onLogin={signInWithGoogle}
              onLogout={signOut}
            />
            <div id="main-content" tabIndex={-1}>
              {children}
            </div>
            <div className="site-width newsletter-wrap">
              <NewsletterForm />
            </div>
            <SiteFooter />
            <LiveAnnouncements />
          </div>
        </ToolkitProvider>
        </ProfileProvider>
      </body>
    </html>
  );
}
