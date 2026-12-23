// Compare the live tables with the original website content.
const fs = require("node:fs");
const ts = require("typescript");
const assert = require("node:assert/strict");
function load(file, imports = {}) {
 const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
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
async function read(table) {
 const url = new URL("/rest/v1/" + table, process.env.SUPABASE_URL);
 url.searchParams.set("select", "*");
 const response = await fetch(url, { headers: { apikey: process.env.SUPABASE_SECRET_KEY }, redirect: "error" });
 if (!response.ok) throw new Error(table + " returned HTTP " + response.status);
 return response.json();
}
async function main() {
 const [rows, steps, tips, examples] = await Promise.all(
  ["toolkits", "toolkit_steps", "toolkit_tips", "practice_examples"].map(read)
 );
 const newsletter = await fetch(new URL("/rest/v1/newsletter_subscribers?select=email&limit=0", process.env.SUPABASE_URL), {
  method: "HEAD", headers: { apikey: process.env.SUPABASE_SECRET_KEY }, redirect: "error",
 });
 assert.ok(newsletter.ok, "Newsletter table returned HTTP " + newsletter.status);
 assert.equal(rows.length, tools.length);
 for (const tool of tools) {
  const row = rows.find(r => r.id === tool.id);
  assert.ok(row, "Missing " + tool.id);
  for (const field of ["slug","title","description","activity","minutes","overview","scenario","script","takeaway"])
   assert.equal(row[field], tool[field], tool.id + "." + field);
  const ordered = list => list.filter(r => r.toolkit_id === tool.id).sort((a,b) => a.position-b.position);
  assert.deepEqual(ordered(steps).map(r => r.text), tool.steps);
  assert.deepEqual(ordered(tips).map(r => ({ title: r.title, text: r.text })), tool.tips);
  const example = examples.find(r => r.toolkit_id === tool.id);
  assert.deepEqual({ before: example.before_text, alternative: example.alternative, reflection: example.reflection }, practiceExamples[tool.slug]);
 }
 console.log("Verified:", rows.length, "toolkits,", steps.length, "steps,", tips.length, "tips,", examples.length, "examples. Newsletter table accessible.");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
