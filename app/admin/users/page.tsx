import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { isCurrentUserAdmin } from "../../admin-access";
import { listUsers, usersPerPage } from "../../admin-users-store";
import { AdminNavigation } from "../admin-navigation";
import { reportError } from "../../../lib/report-error";

export const metadata: Metadata = { title: "User Administration | Unstuck", description: "View Unstuck user accounts in the administration workspace.", robots: { index: false, follow: false } };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function pageLink(page: number, query: string) {
 const params = new URLSearchParams();
 if (query) params.set("q", query);
 if (page > 1) params.set("page", String(page));
 return `/admin/users${params.size ? `?${params}` : ""}`;
}

async function UserList({ page, query }: { page: number; query: string }) {
 const result = await listUsers(page, query).catch((error: unknown) => {
  reportError("Could not load users", error);
  return null;
 });
 if (!result) return <p className="admin-error" role="alert">Couldn’t load users. Please try again.</p>;
 const { users, total } = result;
 return <section className="surface admin-list" aria-labelledby="user-list-title">
  <div className="admin-list-heading"><div><h2 id="user-list-title">User list</h2><p className="muted">{total.toLocaleString("en")} {total === 1 ? "user" : "users"}</p></div></div>
  <Form action="/admin/users" key={query}>
   <div className="admin-filters">
    <label>Search users<input type="search" name="q" maxLength={100} defaultValue={query} placeholder="Name or email" /></label>
    <button className="action-primary" type="submit">Search</button>
    {query && <Link className="action-secondary" href="/admin/users">Clear search</Link>}
   </div>
  </Form>
  <div className="admin-table-wrap"><table><thead><tr><th scope="col">Name</th><th scope="col">Email address</th><th scope="col">Role</th><th scope="col">Newsletter</th><th scope="col">Joined</th></tr></thead>
   <tbody>{users.map(user => <tr key={user.id}><td>{user.display_name}</td><td>{user.email}</td><td>{user.roles.map(role => role === "admin" ? "Admin" : "Member").join(", ")}</td><td>{user.subscribed ? "Subscribed" : "Not subscribed"}</td><td>{dateFormat.format(new Date(user.created_at))}</td></tr>)}</tbody></table></div>
  {!users.length && <p className="admin-empty">{query ? "No users match this search." : "No users to show."}</p>}
  <div className="admin-pagination"><span>Page {page} of {Math.max(1, Math.ceil(total / usersPerPage))}</span><div className="admin-row-actions">
   {page > 1 && <Link className="action-secondary" href={pageLink(page - 1, query)}>Previous</Link>}
   {page * usersPerPage < total && <Link className="action-secondary" href={pageLink(page + 1, query)}>Next</Link>}
  </div></div>
 </section>;
}

export default async function UserAdminPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
 const params = await searchParams;
 const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
 const requested = Number(params.page);
 const page = Number.isSafeInteger(requested) && requested > 0 && requested <= 1000000 ? requested : 1;
 const isAdmin = await isCurrentUserAdmin();
 return <main className="site-width subscriber-admin"><AdminNavigation current="users"/>
  <div className="subscriber-heading"><div><div className="eyebrow-pill"><span className="lime-dot"/>Administration</div><h1>Users</h1><p className="muted">See who has an Unstuck account.</p></div></div>
  {isAdmin ? <UserList page={page} query={query}/> : <p role="status">Log in with an admin account to see users.</p>}
 </main>;
}
