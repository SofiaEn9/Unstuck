"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { headspaces } from "../headspaces";
import { Icon } from "../icons";
import { useTools } from "../toolkit-context";
import { toolIcon } from "../toolkit-model";
import { EntryList } from "./entry-list";
import { localDate } from "./progress-model";
import {
  monthDays, monthSummary, ratingsNeeded, shiftMonth, toolkitProgress,
  type CheckInRecord, type PracticeRecord, type Stage, type ToolkitProgress,
} from "./progress-summary";

const stages: { key: Stage; label: string }[] = [
  { key: "exploring", label: "Exploring" },
  { key: "practising", label: "Practising" },
  { key: "toolkit", label: "Part of my toolkit" },
];
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const never = () => () => {};
const plural = (count: number, one: string, many = one + "s") => `${count} ${count === 1 ? one : many}`;
const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));
const headspaceOf = (key: string) => headspaces.find(item => item.key === key) ?? headspaces[0];

export function ProgressView({ checkIns, practice }: { checkIns: CheckInRecord[]; practice: PracticeRecord[] }) {
  // The server does not know the user's date, so the month appears in the browser.
  const today = useSyncExternalStore(never, () => localDate(), () => null);

  if (!checkIns.length && !practice.length) return <section className="surface content-panel progress-message">
    <h2>Your progress starts with one check-in</h2>
    <p>Notice how you feel, try something small, then tell us if it helped. After that, this page will start to show what works for you.</p>
    <Link className="action-primary" href="/check-in">Start a check-in</Link>
  </section>;

  return <div className="progress-stack">
    {today ? <MonthPanel today={today} checkIns={checkIns} practice={practice}/> : <section className="surface content-panel progress-month" aria-busy="true"><h2>How I’ve been feeling</h2></section>}
    <ToolkitPanels practice={practice}/>
  </div>;
}

function MonthPanel({ today, checkIns, practice }: { today: string; checkIns: CheckInRecord[]; practice: PracticeRecord[] }) {
  const thisMonth = today.slice(0, 7);
  const [month, setMonth] = useState(thisMonth);
  const [day, setDay] = useState<string | null>(null);
  const tools = useTools();
  const inMonth = (entry: { occurred_on: string }) => entry.occurred_on.startsWith(month + "-");
  const monthEntries = { checkIns: checkIns.filter(inMonth), practice: practice.filter(inMonth) };
  const summary = monthSummary(month, checkIns, practice);
  const first = [...checkIns, ...practice].reduce((min, entry) => entry.occurred_on < min ? entry.occurred_on : min, today).slice(0, 7);
  const { offset, days } = monthDays(month);
  const byDay = new Map<string, CheckInRecord[]>();
  for (const entry of checkIns) byDay.set(entry.occurred_on, [...(byDay.get(entry.occurred_on) ?? []), entry]);
  const selected = day ? byDay.get(day) ?? [] : [];

  function move(by: number) {
    setMonth(shiftMonth(month, by));
    setDay(null);
  }

  return <section className="surface content-panel progress-month">
    <div className="panel-heading">
      <h2 aria-live="polite">{formatDate(month + "-01", { month: "long", year: "numeric" })}</h2>
      <div className="panel-actions">
        <button type="button" className="action-secondary" disabled={month <= first} aria-label="Previous month" onClick={() => move(-1)}><Icon name="arrow" className="progress-back"/></button>
        <button type="button" className="action-secondary" disabled={month >= thisMonth} aria-label="Next month" onClick={() => move(1)}><Icon name="arrow"/></button>
      </div>
    </div>
    <ul className="progress-totals">
      <li><strong>{summary.checkIns}</strong> {summary.checkIns === 1 ? "check-in" : "check-ins"}</li>
      <li><strong>{summary.exercises}</strong> {summary.exercises === 1 ? "exercise finished" : "exercises finished"}</li>
      <li><strong>{summary.workUses}</strong> {summary.workUses === 1 ? "time used at work" : "times used at work"}</li>
    </ul>
    <h3>How I’ve been feeling</h3>
    <div className="mood-week" aria-hidden="true">{weekdays.map(name => <span key={name}>{name}</span>)}</div>
    <ol className="mood-calendar">
      {days.map((date, index) => {
        const entries = byDay.get(date) ?? [];
        const latest = entries.at(-1);
        const label = formatDate(date, { month: "long", day: "numeric" });
        return <li key={date} style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}>
          {latest ? <button type="button" className={"mood-day mood-" + latest.headspace} aria-pressed={day === date} aria-label={`${label}: ${entries.map(entry => headspaceOf(entry.headspace).label).join(", ")}`} onClick={() => setDay(day === date ? null : date)}>
            <span>{index + 1}</span><Icon name={headspaceOf(latest.headspace).icon}/>
          </button> : <span className={"mood-day" + (date === today ? " mood-today" : "")}><span className="sr-only">{label}: no check-in</span><span aria-hidden="true">{index + 1}</span></span>}
        </li>;
      })}
    </ol>
    <div className="mood-detail" role="status">
      {day && selected.length ? <><strong>{formatDate(day, { weekday: "long", month: "long", day: "numeric" })}</strong>
        <ul>{selected.map((entry, index) => {
          const tool = tools.find(item => item.id === entry.recommended_id);
          return <li key={index}>{headspaceOf(entry.headspace).label}{tool && <> · suggested <Link href={"/toolkit/" + tool.slug}>{tool.title}</Link></>}</li>;
        })}</ul></> : <p>{summary.checkIns ? "Choose a coloured day to see that check-in." : "No check-ins this month."}</p>}
    </div>
    <ul className="mood-legend" aria-label="Calendar colours">{headspaces.map(item => <li key={item.key}><span className={"mood-swatch mood-" + item.key}><Icon name={item.icon}/></span>{item.label}</li>)}</ul>
    {monthEntries.checkIns.length + monthEntries.practice.length > 0 && <EntryList key={month} {...monthEntries} formatDay={date => formatDate(date, { month: "long", day: "numeric" })}/>}
  </section>;
}

function nextStep(item: ToolkitProgress) {
  if (item.stage === "toolkit") return "You’ve used this at work and it helped.";
  const atWork = `use it at work ${plural(item.workUsesLeft, "more time", "more times")} when it helps`;
  if (item.stage === "practising") return `Next: ${atWork}.`;
  return `Next: finish the exercise on ${plural(item.daysLeft, "more day")}, or ${atWork}.`;
}

function ToolkitPanels({ practice }: { practice: PracticeRecord[] }) {
  const tools = useTools();
  const items = toolkitProgress(practice).flatMap(item => {
    const tool = tools.find(candidate => candidate.id === item.toolkitId);
    return tool ? [{ ...item, tool }] : [];
  });
  const rated = items.filter(item => item.rated > 0);
  const known = rated.filter(item => item.rated >= ratingsNeeded).sort((a, b) => b.helped / b.rated - a.helped / a.rated || b.rated - a.rated);
  const learning = rated.filter(item => item.rated < ratingsNeeded).sort((a, b) => b.rated - a.rated);
  const stageOrder = (item: ToolkitProgress) => stages.findIndex(stage => stage.key === item.stage);
  const skills = [...items].sort((a, b) => stageOrder(b) - stageOrder(a) || a.tool.title.localeCompare(b.tool.title));

  return <>
    <section className="surface content-panel">
      <h2>What helps me</h2>
      {!rated.length && <p>Answer “Did this help?” after an exercise, and your results will gather here.</p>}
      {known.length > 0 && <ul className="progress-list">{known.map(item => <li key={item.toolkitId}>
        <Link href={"/toolkit/" + item.tool.slug}>{item.tool.title}</Link>
        <p>Helped {item.helped} of the {item.rated} times you rated it</p>
        <span className="help-bar" aria-hidden="true"><i style={{ width: `${item.helped / item.rated * 100}%` }}/></span>
      </li>)}</ul>}
      {learning.length > 0 && <><h3>Still learning</h3>
        <ul className="progress-list">{learning.map(item => <li key={item.toolkitId}>
          <Link href={"/toolkit/" + item.tool.slug}>{item.tool.title}</Link>
          <p>Rate it {plural(ratingsNeeded - item.rated, "more time", "more times")} to see how often it helps</p>
        </li>)}</ul></>}
    </section>
    <section className="surface content-panel">
      <h2>Skills I’m building</h2>
      {!skills.length ? <p>Finish an exercise or use a toolkit at work to start your first skill. <Link className="progress-link" href="/tools">Explore the toolkit</Link></p> :
        <ul className="progress-list skill-list">{skills.map(item => <li key={item.toolkitId}>
          <span className="round-icon" aria-hidden="true"><Icon name={toolIcon(item.tool)}/></span>
          <div>
            <Link href={"/toolkit/" + item.tool.slug}>{item.tool.title}</Link>
            <p className="skill-stage"><span className="skill-steps" aria-hidden="true">{stages.map((stage, index) => <i key={stage.key} className={index <= stageOrder(item) ? "on" : ""}/>)}</span>{stages[stageOrder(item)].label}</p>
            <p>{nextStep(item)}</p>
          </div>
        </li>)}</ul>}
    </section>
  </>;
}
