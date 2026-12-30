import { revalidateTag } from "next/cache";
import { isCurrentUserAdmin, sameOrigin } from "../../../admin-access";
import { listManagedToolkits, manageToolkit, ToolkitStoreError } from "../../../admin-toolkit-store";
import { isToolkitIcon, toolkitCacheTag, toolkitCategories, type ToolkitDraft } from "../../../toolkit-model";
import { reportError } from "../../../../lib/report-error";

const headers = { "Cache-Control": "no-store" };
function reply(body: object, status = 200) { return Response.json(body, { status, headers }); }
function denied() { return reply({ error: "Log in with an admin account to manage toolkits." }, 403); }
function failure(error: unknown) {
 if (!(error instanceof ToolkitStoreError) || error.status >= 500) reportError("Could not manage toolkits", error);
 return error instanceof ToolkitStoreError ? reply({ error: error.message }, error.status) : reply({ error: "Couldn’t manage toolkits." }, 500);
}
function text(value: unknown, max = 10000) {
 if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new Error("Invalid or missing text.");
 return value.trim();
}
function parseDraft(value: unknown): ToolkitDraft {
 if (!value || typeof value !== "object") throw new Error();
 const v = value as Record<string, unknown>;
 const slug = text(v.slug, 100);
 if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !isToolkitIcon(v.icon) || !toolkitCategories.some(c => c === v.category)) throw new Error();
 if (typeof v.minutes !== "number" || !Number.isInteger(v.minutes) || v.minutes < 1 || v.minutes > 1440) throw new Error();
 if (!Array.isArray(v.steps) || !v.steps.length || v.steps.length > 50 || !Array.isArray(v.tips) || !v.tips.length || v.tips.length > 50) throw new Error();
 const example = v.example as Record<string, unknown> | null;
 if (!example || typeof example !== "object") throw new Error();
 return { slug, title: text(v.title, 200), description: text(v.description, 1000), activity: text(v.activity, 200),
  minutes: v.minutes, overview: text(v.overview), scenario: text(v.scenario), script: text(v.script), takeaway: text(v.takeaway),
  icon: v.icon, category: v.category as ToolkitDraft["category"], steps: v.steps.map(s => text(s)),
  tips: v.tips.map(t => ({ title: text(t?.title, 200), text: text(t?.text) })),
  example: { before: text(example.before), alternative: text(example.alternative), reflection: text(example.reflection) },
 };
}

export async function GET() {
 if (!(await isCurrentUserAdmin())) return denied();
 try { return reply({ toolkits: await listManagedToolkits() }); } catch (error) { return failure(error); }
}
async function mutate(request: Request, action: "create" | "update" | "delete") {
 if (!sameOrigin(request) || !(await isCurrentUserAdmin())) return denied();
 let id: string | null = null;
 let tool: ToolkitDraft | undefined;
 try {
  const body = await request.json();
  if (!body || typeof body !== "object") throw new Error();
  if (action !== "create") id = text(body.id, 100);
  if (action !== "delete") tool = parseDraft(body.tool);
 } catch { return reply({ error: "Check all required fields, URL slug, category, icon, steps and tips." }, 400); }
 try {
  const savedId = await manageToolkit(action, id, tool);
  // Show the change on the site from the next visit.
  revalidateTag(toolkitCacheTag, { expire: 0 });
  return reply({ id: savedId });
 } catch (error) { return failure(error); }
}
export async function POST(request: Request) { return mutate(request, "create"); }
export async function PATCH(request: Request) { return mutate(request, "update"); }
export async function DELETE(request: Request) { return mutate(request, "delete"); }
