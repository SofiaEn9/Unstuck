import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { isCurrentUserAdmin } from "../../admin-access";
import { feedbackKinds, isFeedbackKind, isFeedbackStatus, type FeedbackKind, type FeedbackStatus } from "../../feedback-model";
import { feedbackPerPage, listFeedback } from "../../feedback-store";
import { getToolkitContent } from "../../toolkit-content";
import { AdminNavigation } from "../admin-navigation";
import { FeedbackActions } from "./feedback-actions";
import { reportError } from "../../../lib/report-error";

export const metadata: Metadata = { title: "Feedback Administration | Unstuck", description: "Read toolkit feedback in the administration workspace.", robots: { index: false, follow: false } };

type Filters = { kind?: FeedbackKind; status?: FeedbackStatus };
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function pageLink(page: number, filters: Filters) {
 const params = new URLSearchParams(filters);
 if (page > 1) params.set("page", String(page));
 return `/admin/feedback${params.size ? `?${params}` : ""}`;
}

async function FeedbackList({ page, filters }: { page: number; filters: Filters }) {
 const result = await Promise.all([listFeedback(page, filters), getToolkitContent()]).catch((error: unknown) => {
  reportError("Could not load feedback", error);
  return null;
 });
 if (!result) return <p className="admin-error" role="alert">Couldn’t load feedback. Please try again.</p>;
 const [{ entries, total }, { tools }] = result;
 const filtered = Boolean(filters.kind || filters.status);
 return <section className="surface admin-list" aria-labelledby="feedback-list-title">
  <div className="admin-list-heading"><div><h2 id="feedback-list-title">Feedback list</h2><p className="muted">{total.toLocaleString("en")} {total === 1 ? "message" : "messages"}</p></div></div>
  <Form action="/admin/feedback" key={`${filters.kind}-${filters.status}`}>
   <div className="admin-filters">
    <label>Type<select name="kind" defaultValue={filters.kind ?? ""}><option value="">All types</option>{Object.entries(feedbackKinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label>Status<select name="status" defaultValue={filters.status ?? ""}><option value="">All</option><option value="new">New</option><option value="reviewed">Reviewed</option></select></label>
    <button className="action-primary" type="submit">Apply filters</button>
    {filtered && <Link className="action-secondary" href="/admin/feedback">Clear filters</Link>}
   </div>
  </Form>
  <div className="admin-table-wrap"><table className="feedback-table"><thead><tr><th scope="col">Received</th><th scope="col">Toolkit</th><th scope="col">Type</th><th scope="col">Message</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
   <tbody>{entries.map(entry => {
    const tool = tools.find(item => item.id === entry.toolkit_id);
    return <tr key={entry.id}>
     <td>{dateFormat.format(new Date(entry.created_at))}</td>
     <td>{tool ? <Link href={`/toolkit/${tool.slug}`}>{tool.title}</Link> : entry.toolkit_title}</td>
     <td>{feedbackKinds[entry.kind]}</td>
     <td><p className="feedback-message">{entry.message}</p>{entry.email && <a href={`mailto:${encodeURIComponent(entry.email)}`}>{entry.email}</a>}</td>
     <td>{entry.status === "new" ? "New" : "Reviewed"}</td>
     <td><FeedbackActions id={entry.id} status={entry.status}/></td>
    </tr>;
   })}</tbody></table></div>
  {!entries.length && <p className="admin-empty">{filtered ? "No feedback matches these filters." : page > 1 ? "No feedback on this page." : "No feedback yet."}</p>}
  <div className="admin-pagination"><span>Page {page} of {Math.max(1, Math.ceil(total / feedbackPerPage))}</span><div className="admin-row-actions">
   {page > 1 && <Link className="action-secondary" href={pageLink(page - 1, filters)}>Previous</Link>}
   {page * feedbackPerPage < total && <Link className="action-secondary" href={pageLink(page + 1, filters)}>Next</Link>}
  </div></div>
 </section>;
}

export default async function FeedbackAdminPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
 const params = await searchParams;
 const filters: Filters = {
  ...(isFeedbackKind(params.kind) && { kind: params.kind }),
  ...(isFeedbackStatus(params.status) && { status: params.status }),
 };
 const requested = Number(params.page);
 const page = Number.isSafeInteger(requested) && requested > 0 && requested <= 1000000 ? requested : 1;
 const isAdmin = await isCurrentUserAdmin();
 return <main className="site-width subscriber-admin"><AdminNavigation current="feedback"/>
  <div className="subscriber-heading"><div><div className="eyebrow-pill"><span className="lime-dot"/>Administration</div><h1>Feedback</h1><p className="muted">Read what people suggest for each toolkit.</p></div></div>
  {isAdmin ? <FeedbackList page={page} filters={filters}/> : <p role="status">Log in with an admin account to see feedback.</p>}
 </main>;
}
