import { sameOrigin } from "../../admin-access";
import { askHelper, HelperBusyError } from "../../helper/gemini";
import { canUseHelper } from "../../helper/helper-access";
import { mentionsDanger, parseMessages, supportReply } from "../../helper/helper-model";
import { getToolkitContent } from "../../toolkit-content";
import { createClient } from "../../../lib/supabase/server";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("The helper is not available.", 403);
  try {
    if (!await canUseHelper()) return fail("Please log in to use the helper.", 403);
    const body: unknown = await request.json().catch(() => null);
    const messages = parseMessages((body as { messages?: unknown } | null)?.messages);
    if (!messages) return fail("That message couldn’t be read. Please start over.", 400);
    if (mentionsDanger(messages[messages.length - 1].text)) return Response.json(supportReply);

    const supabase = await createClient();
    const { data: allowed, error } = await supabase.rpc("use_helper_message");
    if (error) throw new Error(`Could not count the helper message (${error.code}).`);
    if (!allowed) return fail("You’ve reached today’s message limit. You can still use the check-in or browse the toolkits.", 429);

    const { tools } = await getToolkitContent();
    return Response.json(await askHelper(tools, messages, process.env.GEMINI_API_KEY!));
  } catch (error) {
    console.error("Helper:", error instanceof Error ? error.message : "unknown error");
    if (error instanceof HelperBusyError) return fail("The helper is busy right now. Please try again in a minute.", 503);
    return fail("The helper couldn’t answer. Please try again.", 502);
  }
}
