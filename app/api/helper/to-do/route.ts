import { askToDo } from "../../../helper/gemini";
import { parseToDoList } from "../../../helper/helper-model";
import { answerWithHelper } from "../../../helper/helper-request";

export async function POST(request: Request) {
  return answerWithHelper(request, { parse: parseToDoList, written: list => list, ask: askToDo });
}
