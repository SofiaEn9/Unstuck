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
import { Analytics } from "./analytics";
import { AmbientOrbs } from "./ambient-orbs";
import { NewsletterForm } from "./newsletter-form";
import { LiveAnnouncements } from "./live-announcements";
import { KitSync } from "./kit-sync";
import { PageLoading } from "./page-loading";
import type { SavedItem } from "./kit-store";
import { getToolkitContent } from "./toolkit-content";
import { ToolkitProvider } from "./toolkit-context";
import { homeTitle, siteDescription, siteName, siteUrl } from "./seo";
import { createClient, getLogin } from "../lib/supabase/server";
import { signInWithGoogle, signOut } from "./auth/actions";
import { ProfileProvider } from "./settings/profile-context";
import { getNewsletterSubscription } from "./newsletter-store";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: homeTitle,
  description: siteDescription,
  // Proves to Google Search Console who owns the site. Keep it, or access is lost.
  verification: { google: "KODfn63s7a-PzAKRhwl8VjLV6gXjsJKMdq8AwdqWrrA" },
};
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const [{ tools }, user] = await Promise.all([getToolkitContent(), getLogin()]);

  // Fall back to the Google name if the profile cannot be loaded.
  const [{ data: profile }, { data: savedRows }, subscribed] = user
    ? await Promise.all([
        supabase.from("profiles").select("display_name, roles, save_progress").eq("id", user.sub).maybeSingle(),
        supabase.from("saved_items").select("toolkit_id, kind").eq("user_id", user.sub).order("created_at"),
        user.email ? getNewsletterSubscription(user.email) : null,
      ])
    : [{ data: null }, { data: null }, null];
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
            <PageLoading />
          </div>
        </ToolkitProvider>
        </ProfileProvider>
        <Analytics />
      </body>
    </html>
  );
}
