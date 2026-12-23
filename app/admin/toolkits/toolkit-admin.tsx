"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toolkitCategories, toolkitIcons, type ManagedToolkit, type ToolkitDraft } from "../../toolkit-model";

const endpoint = "/api/admin/toolkits";
const emptyDraft = (): ToolkitDraft => ({ slug: "", title: "", description: "", activity: "", minutes: 5,
 overview: "", scenario: "", script: "", takeaway: "", icon: "compass", category: "Communication",
 steps: [""], tips: [{ title: "", text: "" }], example: { before: "", alternative: "", reflection: "" } });

async function request(method = "GET", body?: object) {
 const response = await fetch(endpoint, { method, cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
 const result = await response.json();
 if (!response.ok) throw Object.assign(new Error(result.error || "Something went wrong."), { status: response.status });
 return result;
}

const fields = [
 ["title", "Title", 200], ["slug", "URL slug", 100], ["description", "Short description", 1000],
 ["activity", "Activity name", 200], ["overview", "Overview", 10000], ["scenario", "Scenario", 10000],
 ["script", "Suggested script", 10000], ["takeaway", "Key takeaway", 10000],
] as const;

export function ToolkitAdmin() {
 const [rows, setRows] = useState<ManagedToolkit[]>([]);
 const [draft, setDraft] = useState<ToolkitDraft | null>(null);
 const [editing, setEditing] = useState<string | null>(null);
 const [deleting, setDeleting] = useState<ManagedToolkit | null>(null);
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");
 const [notice, setNotice] = useState("");
 const [unavailable, setUnavailable] = useState(false);
 const [search, setSearch] = useState("");
 const [category, setCategory] = useState("all");
 const [duration, setDuration] = useState("all");

 const load = useCallback(async () => {
  setBusy(true); setError("");
  try { const data = await request(); setRows(data.toolkits); setUnavailable(false); }
  catch (cause) {
   if (cause instanceof Error && "status" in cause && cause.status === 403) setUnavailable(true);
   else setError(cause instanceof Error ? cause.message : "Couldn’t load toolkits.");
  } finally { setBusy(false); }
 }, []);
 useEffect(() => { let active = true; queueMicrotask(() => { if (active) void load(); }); return () => { active = false; }; }, [load]);

 function edit(row?: ManagedToolkit) {
  setEditing(row?.id ?? null); setDeleting(null); setError(""); setNotice("");
  if (row) { const { id, sort_order, ...content } = row; void id; void sort_order; setDraft(structuredClone(content)); }
  else setDraft(emptyDraft());
 }
 async function save(event: FormEvent<HTMLFormElement>) {
  event.preventDefault(); if (!draft) return;
  setBusy(true); setError(""); setNotice("");
  try {
   await request(editing ? "PATCH" : "POST", { id: editing, tool: draft });
   setNotice(editing ? "Toolkit updated." : "Toolkit created."); setDraft(null); setEditing(null); await load();
  } catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t save toolkit."); }
  finally { setBusy(false); }
 }
 async function remove() {
  if (!deleting) return;
  setBusy(true); setError(""); setNotice("");
  try { await request("DELETE", { id: deleting.id }); setDeleting(null); setNotice("Toolkit deleted."); await load(); }
  catch (cause) { setError(cause instanceof Error ? cause.message : "Couldn’t delete toolkit."); }
  finally { setBusy(false); }
 }
 function updateStep(index: number, value: string) {
  if (draft) setDraft({ ...draft, steps: draft.steps.map((s, i) => i === index ? value : s) });
 }
 function moveStep(index: number, direction: number) {
  if (!draft) return;
  const steps = [...draft.steps]; const target = index + direction;
  if (target < 0 || target >= steps.length) return;
  [steps[index], steps[target]] = [steps[target], steps[index]]; setDraft({ ...draft, steps });
 }
 function moveTip(index: number, direction: number) {
  if (!draft) return;
  const tips = [...draft.tips]; const target = index + direction;
  if (target < 0 || target >= tips.length) return;
  [tips[index], tips[target]] = [tips[target], tips[index]]; setDraft({ ...draft, tips });
 }
 const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const visible = rows.filter(row => {
  const content = [row.title, row.slug, row.category, row.description, row.activity, row.overview,
   row.scenario, row.script, row.takeaway, ...row.steps, ...row.tips.flatMap(t => [t.title, t.text])].join(" ").toLowerCase();
  const matchesDuration = duration === "all" || (duration === "short" && row.minutes <= 5)
   || (duration === "medium" && row.minutes > 5 && row.minutes <= 10) || (duration === "long" && row.minutes > 10);
  return (category === "all" || row.category === category) && matchesDuration && terms.every(term => content.includes(term));
 });
 return <>
  <div className="subscriber-heading"><div><div className="eyebrow-pill"><span className="lime-dot"/>Administration</div><h1>Toolkits</h1><p className="muted">Manage the tools and exercises in the public library.</p></div></div>
  {error && <p className="admin-error" role="alert">{error}</p>}
  {notice && <p className="admin-notice" role="status">{notice}</p>}
  {unavailable ? <p>Toolkit administration is available on localhost in development until authentication is added.</p> : <>
   {draft ? <section className="surface toolkit-editor"><h2>{editing ? "Edit toolkit" : "Create toolkit"}</h2>
    <form onSubmit={save}>
     <fieldset><legend>Toolkit details</legend><div className="toolkit-form-grid">
      {fields.map(([key, label, max]) => <label key={key}>{label}{max > 1000 || key === "description" ?
       <textarea required maxLength={max} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })}/> :
       <input required maxLength={max} pattern={key === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined} value={draft[key]} onChange={e => setDraft({ ...draft, [key]: e.target.value })}/>}</label>)}
      <label>Duration in minutes<input type="number" required min={1} max={1440} value={draft.minutes} onChange={e => setDraft({ ...draft, minutes: Number(e.target.value) })}/></label>
      <label>Category<select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value as ToolkitDraft["category"] })}>{toolkitCategories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Icon<select value={draft.icon} onChange={e => setDraft({ ...draft, icon: e.target.value as ToolkitDraft["icon"] })}>{toolkitIcons.map(i => <option key={i}>{i}</option>)}</select></label>
     </div></fieldset>
     <fieldset><legend>Exercise steps</legend>{draft.steps.map((step, i) => <div className="toolkit-repeat" key={i}>
      <label>Step {i + 1}<textarea required maxLength={10000} value={step} onChange={e => updateStep(i, e.target.value)}/></label>
      <div className="admin-row-actions"><button type="button" disabled={i === 0} onClick={() => moveStep(i, -1)}>Move up</button><button type="button" disabled={i === draft.steps.length - 1} onClick={() => moveStep(i, 1)}>Move down</button><button type="button" disabled={draft.steps.length === 1} onClick={() => setDraft({ ...draft, steps: draft.steps.filter((_, n) => n !== i) })}>Remove</button></div>
     </div>)}<button type="button" className="action-secondary" disabled={draft.steps.length >= 50} onClick={() => setDraft({ ...draft, steps: [...draft.steps, ""] })}>Add step</button></fieldset>
     <fieldset><legend>Practical tips</legend>{draft.tips.map((tip, i) => <div className="toolkit-repeat" key={i}>
      <label>Tip {i + 1} title<input required maxLength={200} value={tip.title} onChange={e => setDraft({ ...draft, tips: draft.tips.map((t, n) => n === i ? { ...t, title: e.target.value } : t) })}/></label>
      <label>Tip text<textarea required maxLength={10000} value={tip.text} onChange={e => setDraft({ ...draft, tips: draft.tips.map((t, n) => n === i ? { ...t, text: e.target.value } : t) })}/></label>
      <div className="admin-row-actions"><button type="button" disabled={i === 0} onClick={() => moveTip(i, -1)}>Move up</button><button type="button" disabled={i === draft.tips.length - 1} onClick={() => moveTip(i, 1)}>Move down</button><button type="button" disabled={draft.tips.length === 1} onClick={() => setDraft({ ...draft, tips: draft.tips.filter((_, n) => n !== i) })}>Remove</button></div>
     </div>)}<button type="button" className="action-secondary" disabled={draft.tips.length >= 50} onClick={() => setDraft({ ...draft, tips: [...draft.tips, { title: "", text: "" }] })}>Add tip</button></fieldset>
     <fieldset><legend>Practice example</legend>{([ ["before", "Before response"], ["alternative", "Alternative response"], ["reflection", "Reflection question"] ] as const).map(([key, label]) => <label key={key}>{label}<textarea required maxLength={10000} value={draft.example[key]} onChange={e => setDraft({ ...draft, example: { ...draft.example, [key]: e.target.value } })}/></label>)}</fieldset>
     <div className="admin-row-actions"><button className="action-primary" disabled={busy}>{busy ? "Saving…" : "Save toolkit"}</button><button type="button" className="action-secondary" disabled={busy} onClick={() => { setDraft(null); setEditing(null); }}>Cancel</button></div>
    </form>
   </section> : <section className="surface admin-list"><div className="admin-list-heading"><div><h2>Toolkit library</h2><p className="muted" role="status">{visible.length} of {rows.length} toolkits</p></div><button className="action-primary" disabled={busy} onClick={() => edit()}>Create toolkit</button></div>
    <div className="admin-filters">
     <label>Search toolkits<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Title or content"/></label>
     <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option value="all">All categories</option>{toolkitCategories.map(c => <option key={c}>{c}</option>)}</select></label>
     <label>Duration<select value={duration} onChange={e => setDuration(e.target.value)}><option value="all">Any duration</option><option value="short">5 minutes or less</option><option value="medium">6–10 minutes</option><option value="long">Over 10 minutes</option></select></label>
     <button className="action-secondary" disabled={!search && category === "all" && duration === "all"} onClick={() => { setSearch(""); setCategory("all"); setDuration("all"); }}>Clear filters</button>
    </div>
    <div className="admin-table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Duration</th><th>Actions</th></tr></thead><tbody>{visible.map(row => <tr key={row.id}>
     <td><a className="text-button" href={`/toolkit/${row.slug}`}>{row.title}</a></td><td>{row.category}</td><td>{row.minutes} min</td><td><div className="admin-row-actions">
      <button className="text-button" disabled={busy} onClick={() => edit(row)}>Edit</button><button className="text-button admin-delete" disabled={busy} onClick={() => { setDeleting(row); setError(""); setNotice(""); }}>Delete</button>
     </div></td></tr>)}</tbody></table></div>
    {!visible.length && <p className="admin-empty">{busy ? "Loading toolkits…" : error ? "Unable to load toolkits." : search || category !== "all" || duration !== "all" ? "No toolkits match these filters." : "No toolkits yet."}</p>}
    <button className="action-secondary" disabled={busy} onClick={() => void load()}>Refresh</button>
   </section>}
   {deleting && <section className="surface admin-editor"><h2>Delete toolkit?</h2><p>This permanently removes {deleting.title} and its steps, tips and practice example.</p><div className="admin-row-actions">
    <button className="action-primary admin-danger" disabled={busy} onClick={() => void remove()}>Confirm deletion</button><button className="action-secondary" disabled={busy} onClick={() => setDeleting(null)}>Cancel</button>
   </div></section>}
  </>}
 </>;
}
