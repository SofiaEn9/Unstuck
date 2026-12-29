import Link from "next/link";

export function AdminNavigation({ current }: { current: "newsletter" | "toolkits" | "users" | "feedback" }) {
 return <nav className="admin-nav" aria-label="Administration">
  <Link href="/admin/newsletter" aria-current={current === "newsletter" ? "page" : undefined}>Newsletter</Link>
  <Link href="/admin/toolkits" aria-current={current === "toolkits" ? "page" : undefined}>Toolkits</Link>
  <Link href="/admin/users" aria-current={current === "users" ? "page" : undefined}>Users</Link>
  <Link href="/admin/feedback" aria-current={current === "feedback" ? "page" : undefined}>Feedback</Link>
 </nav>;
}
