// A small in-memory stand-in for Supabase, used by the integration and
// end-to-end tests. It understands only the requests this app makes.
// The real database rules are tested separately in tests/database.

export const secretKey = "test-secret-key";
export const publishableKey = "test-publishable-key";

const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const json = (body, status = 200, headers = {}) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

const privateTables = ["check_ins", "practice_entries", "saved_items"];

/**
 * @param {any[]} tools
 * @param {Record<string, any>} examples
 * @returns {Record<string, any[]>}
 */
export function toolkitTables(tools, examples) {
  const icons = ["feedback", "meeting", "reset", "stress", "conversation", "boundary", "priority", "help", "confidence", "recovery"];
  const categories = { meeting: "Planning & delivery", priority: "Planning & delivery", recovery: "Planning & delivery", reset: "Focus & wellbeing", stress: "Focus & wellbeing" };
  return {
    toolkits: tools.map(({ steps, tips, icon, category, ...tool }, index) => ({
      ...tool, sort_order: index, icon_key: icon ?? (icons.includes(tool.id) ? tool.id : "compass"), category: category ?? categories[tool.id] ?? "Communication",
    })),
    toolkit_steps: tools.flatMap(tool => tool.steps.map((text, position) => ({ toolkit_id: tool.id, position, text }))),
    toolkit_tips: tools.flatMap(tool => tool.tips.map((tip, position) => ({ toolkit_id: tool.id, position, ...tip }))),
    practice_examples: tools.map(tool => {
      const { before, ...example } = examples[tool.slug];
      return { toolkit_id: tool.id, before_text: before, ...example };
    }),
  };
}

function matches(row, name, value) {
  const cell = row[name];
  if (value.startsWith("eq.")) return String(cell) === value.slice(3);
  if (value.startsWith("gte.")) return Date.parse(cell) >= Date.parse(value.slice(4));
  if (value.startsWith("in.(")) return JSON.parse(`[${value.slice(4, -1)}]`).includes(cell);
  throw new Error(`The fake database does not understand ${name}=${value}`);
}
// (first_name.ilike."%ada%",email.ilike."%ada%")
function matchesAny(row, value) {
  return [...value.matchAll(/(\w+)\.ilike\.("(?:[^"\\]|\\.)*")/g)].some(([, name, pattern]) => {
    const wanted = JSON.parse(pattern).slice(1, -1).replace(/\\(.)/g, "$1").toLowerCase();
    return String(row[name]).toLowerCase().includes(wanted);
  });
}

/** @param {Record<string, any[]>} content */
export function createFakeSupabase(content = {}) {
  /** @type {Record<string, any[]>} */
  const tables = {
    toolkits: [], toolkit_steps: [], toolkit_tips: [], practice_examples: [], profiles: [], newsletter_subscribers: [],
    toolkit_feedback: [], check_ins: [], practice_entries: [], saved_items: [], ...structuredClone(content),
  };
  const users = new Map();
  const counters = new Map();
  const confirmations = new Map();
  const failing = new Set();
  const requests = [];
  let created = 0;

  /** @param {{ id?: string, email: string, name?: string, roles?: string[], saveProgress?: boolean }} person */
  function addUser({ id = crypto.randomUUID(), email, name = "Ada Lovelace", roles = ["member"], saveProgress = false }) {
    const user = { id, aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: { full_name: name }, created_at: "2026-01-01T00:00:00Z" };
    const expires_at = Math.floor(Date.now() / 1000) + 3600;
    const claims = { sub: id, email, role: "authenticated", aud: "authenticated", exp: expires_at, session_id: crypto.randomUUID(), user_metadata: user.user_metadata };
    const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode(claims)}.${Buffer.from("fake-signature").toString("base64url")}`;
    users.set(token, user);
    tables.profiles.push({ id, email, display_name: name, roles, save_progress: saveProgress, created_at: user.created_at });
    const session = { access_token: token, refresh_token: "refresh", token_type: "bearer", expires_in: 3600, expires_at, user };
    return { user, session, cookie: { name: "sb-127-auth-token", value: "base64-" + encode(session) } };
  }

  function callFunction(name, body, user) {
    if (name === "use_rate_limit" || name === "use_helper_message") {
      const key = body.p_key ?? `helper:${user?.id}`, limit = body.p_limit ?? 20;
      const used = counters.get(key) ?? 0;
      if (used >= limit) return json(false);
      counters.set(key, used + 1);
      return json(true);
    }
    if (name === "request_newsletter_confirmation") {
      if (tables.newsletter_subscribers.some(row => row.email === body.p_email)) return json(false);
      confirmations.set(body.p_token_hash, { email: body.p_email, first_name: body.p_first_name });
      return json(true);
    }
    if (name === "confirm_newsletter") {
      const waiting = confirmations.get(body.p_token_hash);
      if (!waiting) return json(false);
      confirmations.delete(body.p_token_hash);
      tables.newsletter_subscribers.push({ ...waiting, subscribed_at: new Date().toISOString() });
      return json(true);
    }
    if (name === "manage_toolkit") {
      const { p_action, p_id, p_tool } = body;
      const clash = tables.toolkits.some(row => row.slug === p_tool?.slug && row.id !== p_id);
      if (clash) return json({ code: "23505" }, 409);
      if (p_action !== "create" && !tables.toolkits.some(row => row.id === p_id)) return json({ code: "P0002" }, 500);
      const id = p_id ?? crypto.randomUUID();
      const order = tables.toolkits.find(row => row.id === id)?.sort_order ?? tables.toolkits.length;
      tables.toolkits = tables.toolkits.filter(row => row.id !== id);
      for (const name of ["toolkit_steps", "toolkit_tips", "practice_examples"]) tables[name] = tables[name].filter(row => row.toolkit_id !== id);
      if (p_action !== "delete") {
        const added = toolkitTables([{ ...p_tool, id }], { [p_tool.slug]: p_tool.example });
        delete added.toolkits[0].example;
        added.toolkits[0].sort_order = order;
        for (const [name, rows] of Object.entries(added)) tables[name].push(...rows);
      }
      return json(id);
    }
    return json({ message: "Unknown function" }, 404);
  }

  function queryTable(name, request, url, body, user) {
    const isPrivate = privateTables.includes(name);
    const rows = tables[name];
    if (!rows) return json({ message: "Unknown table" }, 404);
    if (!user && (isPrivate || request.headers.get("apikey") !== secretKey)) return json({ code: "42501", message: "permission denied" }, 401);
    const prefer = request.headers.get("prefer") ?? "";
    const reserved = ["select", "order", "limit", "offset", "or", "columns", "on_conflict"];
    const visible = row => (!isPrivate || row.user_id === user.id) && (name !== "profiles" || !user || row.id === user.id);
    const wanted = row => visible(row)
      && [...url.searchParams].every(([key, value]) => reserved.includes(key) || matches(row, key, value))
      && (!url.searchParams.has("or") || matchesAny(row, url.searchParams.get("or")));

    let result = [];
    if (request.method === "GET") {
      const [column, direction] = (url.searchParams.get("order") ?? "").split(",")[0].split(".");
      result = rows.filter(wanted);
      if (column) result.sort((a, b) => (a[column] < b[column] ? -1 : a[column] > b[column] ? 1 : 0) * (direction === "desc" ? -1 : 1));
      const total = result.length, start = Number(url.searchParams.get("offset") ?? 0);
      result = result.slice(start, start + Number(url.searchParams.get("limit") ?? 1000));
      if (request.headers.get("accept")?.includes("vnd.pgrst.object")) return result.length === 1 ? json(result[0]) : json({ code: "PGRST116", details: "The result contains 0 rows" }, 406);
      return json(result, 200, prefer.includes("count=exact") ? { "Content-Range": `${result.length ? `${start}-${start + result.length - 1}` : "*"}/${total}` } : {});
    }
    if (request.method === "POST") {
      const profile = tables.profiles.find(row => row.id === user?.id);
      if (["check_ins", "practice_entries"].includes(name) && !profile?.save_progress) return json({ code: "42501", message: "row-level security" }, 403);
      for (const item of [body].flat()) {
        if (name === "newsletter_subscribers" && rows.some(row => row.email === item.email)) return json({ code: "23505" }, 409);
        if (name === "saved_items" && rows.some(row => row.user_id === user.id && row.toolkit_id === item.toolkit_id && row.kind === item.kind)) continue;
        const now = new Date(Date.now() + created++).toISOString();
        const row = {
          ...(name === "newsletter_subscribers" ? { subscribed_at: now } : { id: crypto.randomUUID(), created_at: now }),
          ...(name === "toolkit_feedback" && { status: "new" }), ...(name === "practice_entries" && { helped: null }), ...(isPrivate && { user_id: user.id }), ...item,
        };
        rows.push(row);
        result.push(row);
      }
    }
    if (request.method === "PATCH") {
      result = rows.filter(wanted);
      if (name === "newsletter_subscribers" && rows.some(row => row.email === body.email && !result.includes(row))) return json({ code: "23505" }, 409);
      result.forEach(row => Object.assign(row, body));
    }
    if (request.method === "DELETE") {
      result = rows.filter(wanted);
      tables[name] = rows.filter(row => !result.includes(row));
    }
    return prefer.includes("return=representation") ? json(result) : json(null, 204);
  }

  async function handle(request) {
    const url = new URL(request.url);
    const raw = await request.text();
    const body = raw ? JSON.parse(raw) : {};
    requests.push({ method: request.method, path: url.pathname, body });
    const user = users.get(request.headers.get("authorization")?.replace("Bearer ", ""));
    const [, area, , name, extra] = url.pathname.split("/");
    if (failing.has(name) || failing.has(extra)) return json({ message: "Test failure" }, 500);
    if (area === "auth") {
      if (name === "user") return user ? json(user) : json({ code: "bad_jwt", message: "invalid JWT" }, 401);
      if (name === "logout") return json(null, 204);
      if (name === "token") {
        const session = [...users].map(([token, found]) => ({ access_token: token, refresh_token: "refresh", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: found }))[0];
        return body.auth_code === "good-code" && session ? json(session) : json({ code: "bad_code", message: "invalid code" }, 400);
      }
    }
    if (area === "rest" && name === "rpc") {
      if (!user && request.headers.get("apikey") !== secretKey) return json({ code: "42501" }, 401);
      return callFunction(extra, body, user);
    }
    if (area === "rest") return queryTable(name, request, url, body, user);
    return json({ message: "Not found" }, 404);
  }

  return { tables, requests, failing, addUser, handle };
}
