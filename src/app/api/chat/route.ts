import { processCustomerMessage, summarizeHandoff } from "@/lib/agent";
import {
  appendMessage,
  createConversation,
  getConversation,
  getConversationMessages,
  saveAssistantTurn,
} from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send a valid message to continue." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return Response.json({ error: "Send a valid message to continue." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const requestedId = typeof body.conversationId === "string" ? body.conversationId : undefined;
  if (!message) return Response.json({ error: "Message cannot be blank." }, { status: 400 });
  if (message.length > 4000) return Response.json({ error: "Message is too long." }, { status: 413 });

  try {
    const conversation = requestedId
      ? await getConversation(requestedId)
      : await createConversation();
    if (!conversation) {
      return Response.json({ error: "This conversation is no longer available." }, { status: 404 });
    }

    await appendMessage(conversation.id, "customer", message);
    const messages = await getConversationMessages(conversation.id);
    const result = await processCustomerMessage(messages, undefined, conversation.id);
    await saveAssistantTurn({
      conversationId: conversation.id,
      text: result.reply,
      ...(result.handoffReason ? { handoffSummary: summarizeHandoff(messages, result.handoffReason) } : {}),
      ...(result.booking ? { booking: result.booking } : {}),
    });
    return Response.json({ conversationId: conversation.id, reply: result.reply });
  } catch {
    return Response.json(
      { error: "The message could not be saved. Please try again later." },
      { status: 503 },
    );
  }
}