import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  Booking,
  Conversation,
  Handoff,
  Message,
  MessageSpeaker,
  StaffConversation,
  StoreState,
} from "./types";

const emptyState = (): StoreState => ({
  conversations: [],
  messages: [],
  handoffs: [],
  bookings: [],
});

const storePath = () =>
  process.env.VERCEL === "1"
    ? path.join("/tmp", "tidewell-state.json")
    : path.join(process.cwd(), "data", "state.json");

let writeQueue: Promise<void> = Promise.resolve();

function isStoreState(value: unknown): value is StoreState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as Record<string, unknown>;
  return ["conversations", "messages", "handoffs", "bookings"].every((key) =>
    Array.isArray(state[key]),
  );
}

async function readState(): Promise<StoreState> {
  try {
    const raw = await readFile(storePath(), "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isStoreState(parsed)) throw new Error("Persistent store has an invalid shape.");
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyState();
    throw error;
  }
}

async function writeState(state: StoreState): Promise<void> {
  const filePath = storePath();
  const directory = path.dirname(filePath);
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await mkdir(directory, { recursive: true });
  try {
    await writeFile(temporaryPath, JSON.stringify(state), { encoding: "utf8", flag: "wx", mode: 0o600 });
    await rename(temporaryPath, filePath);
  } finally {
    await unlink(temporaryPath).catch(() => undefined);
  }
}

function updateState<T>(update: (state: StoreState) => T): Promise<T> {
  const operation = writeQueue.then(async () => {
    const state = await readState();
    const result = update(state);
    await writeState(state);
    return result;
  });
  writeQueue = operation.then(() => undefined, () => undefined);
  return operation;
}

export async function createConversation(): Promise<Conversation> {
  return updateState((state) => {
    const now = new Date().toISOString();
    const conversation: Conversation = { id: randomUUID(), createdAt: now, updatedAt: now };
    state.conversations.push(conversation);
    return conversation;
  });
}

export async function getConversation(id: string): Promise<Conversation | undefined> {
  await writeQueue;
  const state = await readState();
  return state.conversations.find((conversation) => conversation.id === id);
}

export async function appendMessage(
  conversationId: string,
  speaker: MessageSpeaker,
  text: string,
): Promise<Message> {
  return updateState((state) => {
    const conversation = state.conversations.find((item) => item.id === conversationId);
    if (!conversation) throw new Error("Conversation does not exist.");
    const message: Message = {
      id: randomUUID(),
      conversationId,
      speaker,
      text,
      createdAt: new Date().toISOString(),
    };
    state.messages.push(message);
    conversation.updatedAt = message.createdAt;
    return message;
  });
}

export async function recordHandoff(conversationId: string, summary: string): Promise<Handoff> {
  return updateState((state) => {
    if (!state.conversations.some((item) => item.id === conversationId)) {
      throw new Error("Conversation does not exist.");
    }
    const handoff: Handoff = {
      id: randomUUID(),
      conversationId,
      summary,
      createdAt: new Date().toISOString(),
    };
    state.handoffs.push(handoff);
    return handoff;
  });
}

export async function saveAssistantTurn(input: {
  conversationId: string;
  text: string;
  handoffSummary?: string;
  booking?: Omit<Booking, "id" | "createdAt">;
}): Promise<Message> {
  return updateState((state) => {
    const conversation = state.conversations.find((item) => item.id === input.conversationId);
    if (!conversation) {
      throw new Error("Conversation does not exist.");
    }
    const now = new Date().toISOString();
    if (input.handoffSummary) {
      const handoff: Handoff = {
        id: randomUUID(),
        conversationId: input.conversationId,
        summary: input.handoffSummary,
        createdAt: now,
      };
      state.handoffs.push(handoff);
    }
    if (input.booking) {
      const booking: Booking = { ...input.booking, id: randomUUID(), createdAt: now };
      state.bookings.push(booking);
    }
    const message: Message = {
      id: randomUUID(),
      conversationId: input.conversationId,
      speaker: "assistant",
      text: input.text,
      createdAt: now,
    };
    state.messages.push(message);
    conversation.updatedAt = now;
    return message;
  });
}

export async function getAllBookings(): Promise<Booking[]> {
  await writeQueue;
  const state = await readState();
  return state.bookings;
}

export async function getStaffConversations(): Promise<StaffConversation[]> {
  await writeQueue;
  const state = await readState();
  return state.conversations.map((conversation) => ({
    ...conversation,
    messages: state.messages.filter((message) => message.conversationId === conversation.id),
    handoffs: state.handoffs.filter((handoff) => handoff.conversationId === conversation.id),
    bookings: state.bookings.filter((booking) => booking.conversationId === conversation.id),
  }));
}

export async function getConversationMessages(id: string): Promise<Message[]> {
  await writeQueue;
  const state = await readState();
  return state.messages
    .filter((message) => message.conversationId === id)
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}