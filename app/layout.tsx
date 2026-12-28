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
import { KitSync } from "./kit-sync";
import type { SavedItem } from "./kit-store";
import { getToolkitContent } from "./toolkit-content";
import { ToolkitProvider } from "./toolkit-context";
import { homeTitle, siteDescription, siteName, siteUrl } from "./seo";
import { createClient } from "../lib/supabase/server";
import { signInWithGoogle, signOut } from "./auth/actions";
import { ProfileProvider } from "./settings/profile-context";
import { getNewsletterSubscription } from "./newsletter-store";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: homeTitle,
  description: siteDescription,
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const [
    { tools },
    {
      data: { user },
    },
  ] = await Promise.all([getToolkitContent(), supabase.auth.getUser()]);

  // Fall back to the Google name if the profile cannot be loaded.
  const [{ data: profile }, { data: savedRows }] = user
    ? await Promise.all([
        supabase.from("profiles").select("display_name, roles, save_progress").eq("id", user.id).maybeSingle(),
        supabase.from("saved_items").select("toolkit_id, kind").eq("user_id", user.id).order("created_at"),
      ])
    : [{ data: null }, { data: null }];
  const savedItems: SavedItem[] | null =
    savedRows?.map((row) => ({ toolkitId: row.toolkit_id, kind: row.kind })) ?? null;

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
        <ProfileProvider profile={account ? { ...account, subscribed, saveProgress: profile?.save_progress ?? false } : null}>
        <ToolkitProvider tools={tools}>
          <KitSync items={savedItems} />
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
            <SiteFooter loggedIn={Boolean(account)} />
            <LiveAnnouncements />
          </div>
        </ToolkitProvider>
        </ProfileProvider>
      </body>
    </html>
  );
}
