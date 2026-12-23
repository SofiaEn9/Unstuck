import type { Metadata } from "next";
import { SubscriberAdmin } from "./subscriber-admin";
import { AdminNavigation } from "../admin-navigation";

export const metadata: Metadata = { title: "Newsletter administration | Unstuck", robots: { index: false, follow: false } };

export default function NewsletterAdminPage() {
 return <main className="site-width subscriber-admin"><AdminNavigation current="newsletter"/><SubscriberAdmin /></main>;
}
