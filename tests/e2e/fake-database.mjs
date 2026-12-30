// Serves the stand-in for Supabase to the site while the end-to-end tests run.
import { createServer } from "node:http";
import { runnerImport } from "vite";
import { createFakeSupabase, toolkitTables } from "../support/fake-supabase.mjs";

const { module: data } = await runnerImport("./app/toolkit-data.ts");
const { module: examples } = await runnerImport("./app/practice-examples.ts");
const supabase = createFakeSupabase(toolkitTables(data.tools, examples.practiceExamples));

createServer(async (incoming, outgoing) => {
  const chunks = [];
  for await (const chunk of incoming) chunks.push(chunk);
  const body = Buffer.concat(chunks).toString();
  const url = new URL(incoming.url, "http://127.0.0.1:54998");
  let response;
  if (url.pathname === "/test/ready") response = new Response("ready");
  else if (url.pathname === "/test/user") response = Response.json(supabase.addUser(JSON.parse(body)).cookie);
  else if (url.pathname === "/test/table") response = Response.json(supabase.tables[url.searchParams.get("name")]);
  else response = await supabase.handle(new Request(url, { method: incoming.method, headers: incoming.headers, body: body || undefined }));
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(await response.text());
}).listen(54998, "127.0.0.1");
