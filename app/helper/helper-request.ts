import { sameOrigin } from "../admin-access";
import { createClient } from "../../lib/supabase/server";
import { HelperBusyError } from "./gemini";
import { canUseHelper, helperAllowedHere } from "./helper-access";
import { mentionsDanger, supportReply } from "./helper-model";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// The checks every AI feature shares: location, login, a readable message, safety and the daily limit.
export async function answerWithHelper<T>(request: Request, { parse, written, ask }: {
  parse: (body: unknown) => T | null;
  written: (input: T) => string;
  ask: (input: T, apiKey: string) => Promise<unknown>;
}) {
  if (!sameOrigin(request)) return fail("The AI helper is not available.", 403);
  try {
    if (!await helperAllowedHere()) return fail("The AI helper isn’t available in your location.", 403);
    if (!await canUseHelper()) return fail("Please log in to use the AI helper.", 403);
    const input = parse(await request.json().catch(() => null));
    if (input === null) return fail("That couldn’t be read. Please try again.", 400);
    if (mentionsDanger(written(input))) return Response.json(supportReply);

    const supabase = await createClient();
    const { data: allowed, error } = await supabase.rpc("use_helper_message");
    if (error) throw new Error(`Could not count the helper message (${error.code}).`);
    if (!allowed) return fail("You’ve reached today’s AI limit.", 429);
    return Response.json(await ask(input, process.env.GEMINI_API_KEY!));
  } catch (error) {
    console.error("Helper:", error instanceof Error ? error.message : "unknown error");
    if (error instanceof HelperBusyError) return fail("The AI helper is busy right now.", 503);
    return fail("The AI helper couldn’t answer.", 502);
  }
}
