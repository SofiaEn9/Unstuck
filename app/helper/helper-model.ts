import type { Tool } from "../toolkit-data";
import { headspaces } from "../headspaces";
import type { Headspace } from "../progress/progress-model";

export const maxNoteLength = 1000;
export const maxListLength = 2000;
// The day plan keeps up to 200 characters for a priority.
const maxPriorityLength = 200;
export const timeChoices = [2, 5, 10];

export type CheckInRequest = { headspace: Headspace; situationId: string; minutes: number; note: string };
type SupportReply = { kind: "support"; text: string };
export type CheckInReply = SupportReply
  | { kind: "no-match"; text: string }
  | { kind: "suggestion"; text: string; toolkitId: string; firstStep: string; phrase: string };
export type ToDoReply = SupportReply
  | { kind: "no-match"; text: string }
  | { kind: "plan"; priority: string; reason: string; firstStep: string; later: string[] };

// Written by hand, so this answer never depends on the AI.
export const supportReply: SupportReply = {
  kind: "support",
  text: "I’m sorry you’re dealing with this. It needs more support than a workday toolkit can give. If you or someone else is in immediate danger, contact your local emergency services now. If you’re thinking about harming yourself, or someone is hurting or threatening you, please contact a local crisis line, a health professional or someone you trust today.",
};

// Clear signs of danger are answered here without sending the message to the AI.
// The AI is also asked to notice situations these words miss.
const dangerSigns = [
  /\bsuicid/, /\bself[- ]?harm/, /\boverdos/,
  /\b(kill|hurt|harm|cut)(ing)? (myself|my self)\b/,
  /\b(end|ending|take|taking) my (own )?life\b/, /\bend(ing)? it all\b/,
  /\b(want|wanna|going) (to )?die\b/, /\bbetter off dead\b/,
  /\b(don'?t|do not) want to (live|be alive|be here any ?more)\b/,
];
export function mentionsDanger(text: string) {
  const plain = text.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ");
  return dangerSigns.some(sign => sign.test(plain));
}

const fields = (value: unknown) => value && typeof value === "object" ? value as Record<string, unknown> : {};

export function parseCheckIn(value: unknown): CheckInRequest | null {
  const { headspace, situationId, minutes, note } = fields(value);
  const feeling = headspaces.find(item => item.key === headspace);
  if (!feeling || typeof situationId !== "string" || !situationId || situationId.length > 100) return null;
  if (typeof minutes !== "number" || !timeChoices.includes(minutes)) return null;
  if (typeof note !== "string" || note.length > maxNoteLength) return null;
  return { headspace: feeling.key, situationId, minutes, note: note.trim() };
}

export function parseToDoList(value: unknown): string | null {
  const { list } = fields(value);
  return typeof list === "string" && list.trim() && list.length <= maxListLength ? list.trim() : null;
}

const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

// The AI's answers are checked before anyone sees them. Unknown toolkits are refused.
export function readCheckInReply(raw: string, tools: Tool[]): CheckInReply {
  const data = fields(JSON.parse(raw));
  if (data.kind === "support") return supportReply;
  const text = clean(data.reply, 1000);
  if (!text) throw new Error("Empty helper answer.");
  if (data.kind === "no-match") return { kind: "no-match", text };
  const tool = tools.find(item => item.id === data.toolkit_id);
  if (data.kind !== "suggestion" || !tool) throw new Error("Unexpected helper answer.");
  const phrase = clean(data.phrase, 500).replace(/^["“]|["”]$/g, "");
  return {
    kind: "suggestion", text, toolkitId: tool.id,
    firstStep: clean(data.first_step, 300) || tool.steps[0] || "",
    phrase: phrase || tool.script.replace(/^“|”$/g, ""),
  };
}

export function readToDoReply(raw: string): ToDoReply {
  const data = fields(JSON.parse(raw));
  if (data.kind === "support") return supportReply;
  const text = clean(data.reply, 1000);
  if (!text) throw new Error("Empty helper answer.");
  if (data.kind === "no-match") return { kind: "no-match", text };
  const priority = clean(data.priority, maxPriorityLength), firstStep = clean(data.first_step, 300);
  if (data.kind !== "plan" || !priority || !firstStep) throw new Error("Unexpected helper answer.");
  const later = Array.isArray(data.later) ? data.later.map(item => clean(item, 200)).filter(Boolean).slice(0, 30) : [];
  return { kind: "plan", priority, reason: text, firstStep, later };
}
