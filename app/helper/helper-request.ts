import { sameOrigin } from "../admin-access";
import { createClient } from "../../lib/supabase/server";
import { HelperBusyError, type BusyUntil } from "./gemini";
import { canUseHelper, helperAllowedHere } from "./helper-access";
import { mentionsDanger, supportReply } from "./helper-model";
import { reportError } from "../../lib/report-error";

// `tomorrow` tells the page that trying again today will not help.
const fail = (error: string, status: number, tomorrow = false) => Response.json({ error, tomorrow }, { status });

const busyMessages: Record<BusyUntil, string> = {
  minute: "Our AI is catching its breath. Please try again in a minute.",
  tomorrow: "Our AI needs some rest. Please try again tomorrow.",
  later: "Our AI needs a short rest. Please try again later.",
};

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
    if (!allowed) return fail("You’ve used all your AI suggestions for today. They’ll be back tomorrow.", 429, true);
    return Response.json(await ask(input, process.env.GEMINI_API_KEY!));
  } catch (error) {
    if (error instanceof HelperBusyError) {
      // Expected on Gemini's limits, so it is logged but not reported.
      console.error("Helper:", error.message);
      return fail(busyMessages[error.until], 503, error.until === "tomorrow");
    }
    reportError("Helper", error);
    return fail("The AI helper couldn’t answer.", 502);
  }
}
