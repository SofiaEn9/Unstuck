// Uses an isolated in-memory Data API substitute. Pass --production after a build to test denial.
const http = require("node:http");
const { spawn } = require("node:child_process");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const rows = [];
const mock = http.createServer(async (req, res) => {
 const url = new URL(req.url, "http://localhost");
 if (url.pathname !== "/rest/v1/newsletter_subscribers" || req.headers.apikey !== "test-key") {
  res.writeHead(403).end("{}"); return;
 }
 let raw = "";
 for await (const chunk of req) raw += chunk;
 const body = raw ? JSON.parse(raw) : null;
 const filter = url.searchParams.get("email");
 const index = filter ? rows.findIndex(row => `eq.${row.email}` === filter) : -1;
 let result = [];
 if (req.method === "GET") result = rows;
 if (req.method === "POST" || req.method === "PATCH") {
  if (rows.some((row, i) => row.email === body.email && i !== index)) { res.writeHead(409).end("{}"); return; }
  if (req.method === "POST") { const row = { ...body, subscribed_at: new Date().toISOString() }; rows.push(row); result = [row]; }
  else if (index >= 0) { Object.assign(rows[index], body); result = [rows[index]]; }
 }
 if (req.method === "DELETE" && index >= 0) result = rows.splice(index, 1);
 res.writeHead(200, { "Content-Type": "application/json", "Content-Range": `${result.length ? `0-${result.length - 1}` : "*"}/${rows.length}` });
 res.end(JSON.stringify(result));
});

async function main() {
 await new Promise(resolve => mock.listen(0, "127.0.0.1", resolve));
 const mockPort = mock.address().port;
 const origin = "http://127.0.0.1:3197";
 const production = process.argv.includes("--production");
 let project = process.cwd();
 let temporary;
 if (!production) {
  // Next permits one dev server per project. Use a separate project for tests.
  temporary = fs.mkdtempSync(path.join(os.tmpdir(), "unstuck-admin-test-"));
  project = temporary;
  for (const file of ["app/admin-access.ts", "app/admin-subscribers-store.ts", "app/api/admin/subscribers/route.ts", "package.json", "tsconfig.json"]) {
   const destination = path.join(project, file);
   fs.mkdirSync(path.dirname(destination), { recursive: true });
   fs.copyFileSync(file, destination);
  }
  fs.writeFileSync(path.join(project, "app/layout.tsx"), "export default function Layout({children}: {children: React.ReactNode}) { return <html><body>{children}</body></html> }");
  fs.writeFileSync(path.join(project, "app/page.tsx"), "export default function Page() { return null }");
  fs.symlinkSync(path.resolve("node_modules"), path.join(project, "node_modules"), "junction");
 }
 const child = spawn(process.execPath, [path.resolve("node_modules/next/dist/bin/next"), production ? "start" : "dev", ...(production ? [] : ["--webpack"]), "-H", "127.0.0.1", "-p", "3197"], {
  cwd: project,
  env: { ...process.env, SUPABASE_URL: `http://127.0.0.1:${mockPort}`, SUPABASE_SECRET_KEY: "test-key" },
  stdio: "ignore",
 });
 try {
  let ready = false;
  for (let i = 0; i < 240; i++) {
   try { await fetch(`${origin}/api/admin/subscribers`); ready = true; break; } catch { await new Promise(resolve => setTimeout(resolve, 250)); }
  }
  assert.ok(ready, "Next.js server did not start");
  const endpoint = `${origin}/api/admin/subscribers`;
  if (production) {
   assert.equal((await fetch(endpoint)).status, 403);
   console.log("Production subscriber access correctly denied."); return;
  }
  const send = (url, method, body, source = origin) => fetch(url, { method, headers: { "Content-Type": "application/json", Origin: source }, body: body ? JSON.stringify(body) : undefined });
  const list = () => fetch(endpoint);
  assert.equal((await list()).status, 200);
  assert.equal((await send(endpoint, "POST", { firstName: "Ada", email: "ada@example.com" }, "https://evil.example")).status, 403);
  assert.equal((await send(endpoint, "POST", { firstName: "Ada", email: "ada@example.com" })).status, 200);
  assert.equal((await send(endpoint, "POST", { firstName: "Ada", email: "ada@example.com" })).status, 409);
  assert.equal((await (await list()).json()).subscribers[0].first_name, "Ada");
  assert.equal((await send(endpoint, "PATCH", { originalEmail: "ada@example.com", firstName: "Ada M", email: "ada2@example.com" })).status, 200);
  assert.equal((await (await list()).json()).subscribers[0].email, "ada2@example.com");
  assert.equal((await send(endpoint, "DELETE", { originalEmail: "ada2@example.com" })).status, 200);
  assert.equal((await (await list()).json()).total, 0);
  console.log("Local newsletter admin CRUD and origin checks passed.");
 } finally {
  child.kill(); mock.close();
  if (temporary) {
   if (child.exitCode === null && child.signalCode === null) await new Promise(resolve => child.once("exit", resolve));
   const resolved = path.resolve(temporary);
   if (path.dirname(resolved) === path.resolve(os.tmpdir()) && path.basename(resolved).startsWith("unstuck-admin-test-")) {
    fs.unlinkSync(path.join(resolved, "node_modules"));
    fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
   }
  }
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
