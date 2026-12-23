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

export const metadata:Metadata={
 title:"Unstuck | Calm workday navigation",
 description:"Practical tools, check-ins, and gentle focus activities for whatever your workday brings."
};
export default async function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
 const {tools}=await getToolkitContent();
 return <html lang="en"><body suppressHydrationWarning><ToolkitProvider tools={tools}><div className="site-shell"><AmbientOrbs/><SiteHeader/><div id="main-content" tabIndex={-1}>{children}</div><div className="site-width newsletter-wrap"><NewsletterForm/></div><SiteFooter/><LiveAnnouncements/></div></ToolkitProvider></body></html>;
}
