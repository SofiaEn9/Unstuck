// Run before changing the original TypeScript content.
const fs = require("node:fs");
const ts = require("typescript");

function load(file, imports = {}) {
  const source = fs.readFileSync(file, "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const compiled = { exports: {} };
  new Function("module", "exports", "require", js)(compiled, compiled.exports, name => {
    if (name in imports) return imports[name];
    throw new Error("Unexpected import: " + name);
  });
  return compiled.exports;
}

const additional = load("app/additional-tools.ts");
const { tools } = load("app/toolkit-data.ts", { "./additional-tools": additional });
const { practiceExamples } = load("app/practice-examples.ts");
const quote = value => "'" + String(value).replaceAll("'", "''") + "'";
const rows = (items, convert) => items.map(item => "(" + convert(item).map(quote).join(", ") + ")").join(",\n");

let sql = `-- Toolkit content and its ordered instructions, tips and practice examples.
create table if not exists public.toolkits (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null,
  activity text not null,
  minutes integer not null check (minutes > 0),
  overview text not null,
  scenario text not null,
  script text not null,
  takeaway text not null,
  sort_order integer not null unique
);
create table if not exists public.toolkit_steps (
  toolkit_id text not null references public.toolkits(id) on delete cascade,
  position integer not null,
  text text not null,
  primary key (toolkit_id, position)
);
create table if not exists public.toolkit_tips (
  toolkit_id text not null references public.toolkits(id) on delete cascade,
  position integer not null,
  title text not null,
  text text not null,
  primary key (toolkit_id, position)
);
create table if not exists public.practice_examples (
  toolkit_id text primary key references public.toolkits(id) on delete cascade,
  before_text text not null,
  alternative text not null,
  reflection text not null
);
alter table public.toolkits enable row level security;
alter table public.toolkit_steps enable row level security;
alter table public.toolkit_tips enable row level security;
alter table public.practice_examples enable row level security;
revoke all on public.toolkits, public.toolkit_steps, public.toolkit_tips, public.practice_examples from anon, authenticated;
grant select on public.toolkits, public.toolkit_steps, public.toolkit_tips, public.practice_examples to service_role;
\n`;

// Insert only missing rows so rerunning the seed preserves dashboard edits.
sql += "insert into public.toolkits (id, slug, title, description, activity, minutes, overview, scenario, script, takeaway, sort_order) values\n";
sql += rows(tools, t => [t.id,t.slug,t.title,t.description,t.activity,t.minutes,t.overview,t.scenario,t.script,t.takeaway,tools.indexOf(t)]);
sql += "\non conflict (id) do nothing;\n";
sql += "insert into public.toolkit_steps (toolkit_id, position, text) values\n";
sql += rows(tools.flatMap(t => t.steps.map((text,i) => [t.id,i,text])), x => x);
sql += "\non conflict (toolkit_id, position) do nothing;\n";
sql += "insert into public.toolkit_tips (toolkit_id, position, title, text) values\n";
sql += rows(tools.flatMap(t => t.tips.map((tip,i) => [t.id,i,tip.title,tip.text])), x => x);
sql += "\non conflict (toolkit_id, position) do nothing;\n";
sql += "insert into public.practice_examples (toolkit_id, before_text, alternative, reflection) values\n";
sql += rows(tools, t => {
  const example = practiceExamples[t.slug];
  if (!example) throw new Error("Missing example: " + t.slug);
  return [t.id,example.before,example.alternative,example.reflection];
});
sql += "\non conflict (toolkit_id) do nothing;\n";
fs.writeFileSync("supabase/migrations/20261223000200_toolkit_content.sql", sql);
