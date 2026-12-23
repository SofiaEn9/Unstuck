"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Subscriber, SubscriberFilters } from "../../admin-subscribers-store";

type Editor = { originalEmail?: string; firstName: string; email: string };
const endpoint = "/api/admin/subscribers";

async function api(path: string, method = "GET", body?: object) {
 const response = await fetch(path, { method, cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
 const result = await response.json();
 if (!response.ok) throw Object.assign(new Error(result.error || "Something went wrong."), { status: response.status });
 return result;
}

function displayDate(value: string) {
 const date = new Date(value);
 return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function SubscriberAdmin() {
 const [access, setAccess] = useState<"checking" | "available" | "unavailable">("checking");
 const [rows, setRows] = useState<Subscriber[]>([]);
 const [total, setTotal] = useState(0);
 const [page, setPage] = useState(1);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");
 const [notice, setNotice] = useState("");
 const [editor, setEditor] = useState<Editor | null>(null);
 const [deleting, setDeleting] = useState<Subscriber | null>(null);
 const [search, setSearch] = useState("");
 const [period, setPeriod] = useState<SubscriberFilters["period"]>("all");
 const requestId = useRef(0);

 const load = useCallback(async (target: number, filters: SubscriberFilters) => {
  const id = ++requestId.current;
  setBusy(true); setError("");
  try {
   const params = new URLSearchParams({ page: String(target), q: filters.query, period: filters.period });
   const data = await api(`${endpoint}?${params}`);
   if (id !== requestId.current) return;
   setRows(data.subscribers); setTotal(data.total); setPage(target); setAccess("available");
  } catch (cause) {
   if (id !== requestId.current) return;
   if (cause instanceof Error && "status" in cause && cause.status === 403) {
    setAccess("unavailable"); setRows([]); setTotal(0); setEditor(null); setDeleting(null);
   } else { setAccess("available"); setError(cause instanceof Error ? cause.message : "Couldn’t load subscribers."); }
  } finally { if (id === requestId.current) setBusy(false); }
 }, []);

 useEffect(() => {
  const sequence = requestId;
  const timer = setTimeout(() => { void load(1, { query: search.trim(), period }); }, 250);
  return () => { clearTimeout(timer); sequence.current++; };
 }, [load, search, period]);

 const filters: SubscriberFilters = { query: search.trim(), period };

 async function save(event: FormEvent<HTMLFormElement>) {
  event.preventDefault(); if (!editor) return;
  setBusy(true); setError(""); setNotice("");
  try {
   await api(endpoint, editor.originalEmail ? "PATCH" : "POST", editor);
   setNotice(editor.originalEmail ? "Subscriber updated." : "Subscriber added."); setEditor(null);
   if (editor.originalEmail) await load(page, filters);
   else if (search || period !== "all") { setSearch(""); setPeriod("all"); }
   else await load(1, filters);
  } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t save subscriber."); }
  finally { setBusy(false); }
 }

 async function remove() {
  if (!deleting) return;
  setBusy(true); setError(""); setNotice("");
  try {
   await api(endpoint, "DELETE", { originalEmail: deleting.email });
   setDeleting(null); setNotice("Subscriber deleted.");
   await load(rows.length === 1 && page > 1 ? page - 1 : page, filters);
  } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t delete subscriber."); }
  finally { setBusy(false); }
 }

 const visible = rows;
 return <>
  <div className="subscriber-heading"><div><div className="eyebrow-pill"><span className="lime-dot"/>Administration</div><h1>Newsletter subscribers</h1><p className="muted">Manage the people on your newsletter list.</p></div>
  </div>
  {error && <p className="admin-error" role="alert">{error}</p>}
  {notice && <p className="admin-notice" role="status">{notice}</p>}
  {access === "checking" && <p role="status">Loading subscribers…</p>}
  {access === "unavailable" && <p role="status">Subscriber administration is available on localhost in development until authentication is added.</p>}
  {access === "available" && <>
   <section className="surface admin-list" aria-labelledby="subscriber-list-title">
    <div className="admin-list-heading"><div><h2 id="subscriber-list-title">Subscriber list</h2><p className="muted">{total.toLocaleString()} {total === 1 ? "subscriber" : "subscribers"}</p></div>
     <button className="action-primary" disabled={busy} onClick={() => { setEditor({ firstName: "", email: "" }); setDeleting(null); setError(""); setNotice(""); }}>Add subscriber</button>
    </div>
    <div className="admin-filters">
     <label>Search subscribers<input type="search" maxLength={100} value={search} onChange={e => setSearch(e.target.value)} placeholder="Name or email" /></label>
     <label>Subscribed<select value={period} onChange={e => setPeriod(e.target.value as SubscriberFilters["period"])}>
      <option value="all">All time</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option>
     </select></label>
     <button className="action-secondary" disabled={!search && period === "all"} onClick={() => { setSearch(""); setPeriod("all"); }}>Clear filters</button>
    </div>
    <div className="admin-table-wrap"><table><thead><tr><th scope="col">First name</th><th scope="col">Email address</th><th scope="col">Subscribed</th><th scope="col">Actions</th></tr></thead>
     <tbody>{visible.map(row => <tr key={row.email}><td>{row.first_name}</td><td>{row.email}</td><td>{displayDate(row.subscribed_at)}</td><td><div className="admin-row-actions">
      <button className="text-button" disabled={busy} onClick={() => { setEditor({ originalEmail: row.email, firstName: row.first_name, email: row.email }); setDeleting(null); setError(""); setNotice(""); }}>Edit</button>
      <button className="text-button admin-delete" disabled={busy} onClick={() => { setDeleting(row); setEditor(null); setError(""); setNotice(""); }}>Delete</button>
     </div></td></tr>)}</tbody></table></div>
    {!visible.length && <p className="admin-empty">{busy ? "Loading subscribers…" : error ? "Unable to load subscribers." : search || period !== "all" ? "No subscribers match these filters." : "No subscribers yet."}</p>}
    <div className="admin-pagination"><span>Page {page} of {Math.max(1, Math.ceil(total / 50))}</span><div className="admin-row-actions">
     <button className="action-secondary" disabled={busy || page <= 1} onClick={() => void load(page - 1, filters)}>Previous</button>
     <button className="action-secondary" disabled={busy || page * 50 >= total} onClick={() => void load(page + 1, filters)}>Next</button>
     <button className="action-secondary" disabled={busy} onClick={() => void load(page, filters)}>Refresh</button>
    </div></div>
   </section>
   {editor && <section className="surface admin-editor" aria-labelledby="editor-title"><h2 id="editor-title">{editor.originalEmail ? "Edit subscriber" : "Add subscriber"}</h2>
    <form onSubmit={save}><label>First name<input required maxLength={80} value={editor.firstName} onChange={e => setEditor({ ...editor, firstName: e.target.value })} /></label>
     <label>Email address<input required type="email" maxLength={254} value={editor.email} onChange={e => setEditor({ ...editor, email: e.target.value })} /></label>
     <div className="admin-row-actions"><button className="action-primary" disabled={busy}>{busy ? "Saving…" : "Save subscriber"}</button><button type="button" className="action-secondary" disabled={busy} onClick={() => setEditor(null)}>Cancel</button></div>
    </form></section>}
   {deleting && <section className="surface admin-editor" aria-labelledby="delete-title"><h2 id="delete-title">Delete subscriber?</h2><p>This will permanently remove {deleting.email} from the list.</p>
    <div className="admin-row-actions"><button className="action-primary admin-danger" disabled={busy} onClick={() => void remove()}>Confirm deletion</button><button className="action-secondary" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button></div>
   </section>}
  </>}
 </>;
}
