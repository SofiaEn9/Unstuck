import type { Tool } from "../toolkit-data";

export const maxMessageLength = 1000;
export const maxUserMessages = 6;
const maxReplyLength = 2000;

export type HelperMessage = { role: "user" | "helper"; text: string };
export type HelperReply =
  | { kind: "question" | "no-match" | "support"; text: string }
  | { kind: "suggestion"; text: string; toolkitId: string; phrase: string };

// Written by hand, so this answer never depends on the AI.
export const supportReply: HelperReply = {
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

// Accepts only a short conversation that takes turns and ends with the user.
export function parseMessages(value: unknown): HelperMessage[] | null {
  if (!Array.isArray(value) || value.length % 2 === 0 || value.length > maxUserMessages * 2 - 1) return null;
  const messages: HelperMessage[] = [];
  for (const [index, item] of value.entries()) {
    const role = index % 2 === 0 ? "user" : "helper";
    if (!item || typeof item !== "object" || item.role !== role || typeof item.text !== "string") return null;
    const text = item.text.trim();
    if (!text || text.length > (role === "user" ? maxMessageLength : maxReplyLength)) return null;
    messages.push({ role, text });
  }
  return messages;
}

// The AI's answer is checked before anyone sees it. Unknown toolkits are refused.
export function readReply(raw: string, tools: Tool[]): HelperReply {
  const data: unknown = JSON.parse(raw);
  if (!data || typeof data !== "object") throw new Error("Unexpected helper answer.");
  const { kind, reply, toolkit_id: toolkitId, phrase } = data as Record<string, unknown>;
  if (kind === "support") return supportReply;
  const text = typeof reply === "string" ? reply.trim().slice(0, maxReplyLength) : "";
  if (!text) throw new Error("Empty helper answer.");
  if (kind === "question" || kind === "no-match") return { kind, text };
  const tool = tools.find(item => item.id === toolkitId);
  if (kind !== "suggestion" || !tool) throw new Error("Unexpected helper answer.");
  const adapted = typeof phrase === "string" ? phrase.trim().replace(/^["“]|["”]$/g, "").slice(0, 500) : "";
  return { kind, text, toolkitId: tool.id, phrase: adapted || tool.script.replace(/^“|”$/g, "") };
}
