import type { Metadata } from "next";
import "./globals.css";
import "./dashboard.css";
import { SiteFooter } from "./site-footer";
export const metadata: Metadata = {
 title: "Unstuck | A practical toolkit for your workday",
 description: "Find a practical activity to navigate feedback, meetings, stress, difficult conversations and moments when you need a reset."
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
 return <html lang="en"><body suppressHydrationWarning>{children}<SiteFooter/></body></html>;
}
