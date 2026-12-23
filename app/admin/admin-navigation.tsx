import Link from "next/link";

export function AdminNavigation({ current }: { current: "newsletter" | "toolkits" }) {
 return <nav className="admin-nav" aria-label="Administration">
  <Link href="/admin/newsletter" aria-current={current === "newsletter" ? "page" : undefined}>Newsletter</Link>
  <Link href="/admin/toolkits" aria-current={current === "toolkits" ? "page" : undefined}>Toolkits</Link>
 </nav>;
}
