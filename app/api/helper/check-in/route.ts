import { askCheckIn } from "../../../helper/gemini";
import { parseCheckIn } from "../../../helper/helper-model";
import { answerWithHelper } from "../../../helper/helper-request";
import { getToolkitContent } from "../../../toolkit-content";

export async function POST(request: Request) {
  return answerWithHelper(request, {
    parse: parseCheckIn,
    written: checkIn => checkIn.note,
    ask: async (checkIn, apiKey) => askCheckIn((await getToolkitContent()).tools, checkIn, apiKey),
  });
}
