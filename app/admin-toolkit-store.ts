import "server-only";
import type { ManagedToolkit, ToolkitDraft } from "./toolkit-model";

type Row = Omit<ManagedToolkit, "icon" | "steps" | "tips" | "example"> & { icon_key: ManagedToolkit["icon"] };
type Step = { toolkit_id: string; position: number; text: string };
type Tip = Step & { title: string };
type Example = { toolkit_id: string; before_text: string; alternative: string; reflection: string };
export class ToolkitStoreError extends Error {
 constructor(public status: number, message: string) { super(message); }
}
async function rest<T>(path: string, body?: object): Promise<T> {
 const url = process.env.SUPABASE_URL;
 const key = process.env.SUPABASE_SECRET_KEY;
 if (!url || !key) throw new ToolkitStoreError(503, "Supabase is not configured.");
 let response: Response;
 try {
  response = await fetch(new URL(`/rest/v1/${path}`, url), {
   method: body ? "POST" : "GET", headers: { apikey: key, "Content-Type": "application/json" },
   body: body ? JSON.stringify(body) : undefined, cache: "no-store", redirect: "error",
  });
 } catch { throw new ToolkitStoreError(502, "Couldn’t connect to Supabase."); }
 if (!response.ok) {
  const error = await response.json().catch(() => ({}));
  if (error.code === "23505") throw new ToolkitStoreError(409, "A toolkit with that URL slug already exists.");
  if (error.code === "P0002") throw new ToolkitStoreError(404, "Toolkit not found.");
  throw new ToolkitStoreError(502, "Couldn’t access toolkit data. Check the Supabase migration and permissions.");
 }
 return response.json() as Promise<T>;
}

export async function listManagedToolkits(): Promise<ManagedToolkit[]> {
 const [rows, steps, tips, examples] = await Promise.all([
  rest<Row[]>("toolkits?select=*&order=sort_order.asc"),
  rest<Step[]>("toolkit_steps?select=*&order=position.asc"),
  rest<Tip[]>("toolkit_tips?select=*&order=position.asc"),
  rest<Example[]>("practice_examples?select=*"),
 ]);
 return rows.map(({ icon_key, ...row }) => {
  const example = examples.find(item => item.toolkit_id === row.id);
  return { ...row, icon: icon_key,
   steps: steps.filter(item => item.toolkit_id === row.id).map(item => item.text),
   tips: tips.filter(item => item.toolkit_id === row.id).map(({ title, text }) => ({ title, text })),
   example: { before: example?.before_text ?? "", alternative: example?.alternative ?? "", reflection: example?.reflection ?? "" },
  };
 });
}

export async function manageToolkit(action: "create" | "update" | "delete", id: string | null, tool?: ToolkitDraft) {
 return rest<string>("rpc/manage_toolkit", { p_action: action, p_id: id, p_tool: tool ?? null });
}
