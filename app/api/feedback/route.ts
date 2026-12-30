import { sameOrigin } from "../../admin-access";
import { isFeedbackKind, messageLimit } from "../../feedback-model";
import { addFeedback } from "../../feedback-store";
import { visitorAddress, withinLimit } from "../../rate-limit";
import { getToolkitContent } from "../../toolkit-content";
import { reportError } from "../../../lib/report-error";

function invalid(error: string) { return Response.json({ error }, { status: 400 }); }

export async function POST(request: Request) {
 if (!sameOrigin(request)) return Response.json({ error: "Forbidden." }, { status: 403 });
 let body: Record<string, unknown>;
 try {
  const parsed: unknown = await request.json();
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
  body = parsed as Record<string, unknown>;
 } catch { return invalid("Invalid form data."); }

 // People never see this field. Bots that fill it in are told it worked.
 if (body.website) return Response.json({ ok: true });

 const message = typeof body.message === "string" ? body.message.trim() : "";
 const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
 if (!isFeedbackKind(body.kind)) return invalid("Choose a type of feedback.");
 if (!message || message.length > messageLimit) return invalid(`Write a message of up to ${messageLimit} characters.`);
 if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return invalid("Enter a valid email address, or leave it empty.");

 try {
  const { tools } = await getToolkitContent();
  const tool = tools.find(item => item.id === body.toolkitId);
  if (!tool) return invalid("This toolkit is no longer available.");
  if (!(await withinLimit("feedback-visitor", visitorAddress(request)))) return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  await addFeedback({ toolkit_id: tool.id, toolkit_title: tool.title, kind: body.kind, message, email: email || null });
  return Response.json({ ok: true });
 } catch (error) {
  reportError("Could not save feedback", error);
  return Response.json({ error: "We couldn’t send your feedback. Please try again." }, { status: 500 });
 }
}
