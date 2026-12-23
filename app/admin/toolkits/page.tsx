import type { Metadata } from "next";
import { AdminNavigation } from "../admin-navigation";
import { ToolkitAdmin } from "./toolkit-admin";

export const metadata: Metadata = { title: "Toolkit administration | Unstuck", robots: { index: false, follow: false } };
export default function ToolkitAdminPage() {
 return <main className="site-width subscriber-admin"><AdminNavigation current="toolkits"/><ToolkitAdmin /></main>;
}
