import type {
    ChatMessage,
    Conversation,
    ConversationListResult,
    ConversationType,
    MessageListResult,
    MessageReadReceipt,
    MessageStatus,
    MessageType,
} from "@/types/chat";

import type { FriendUser } from "@/types/friend";

type UnknownRecord = Record<string, unknown>;

const CONVERSATION_TYPES: ConversationType[] = ["PRIVATE", "GROUP"];

const MESSAGE_TYPES: MessageType[] = ["TEXT", "IMAGE", "VOICE", "SYSTEM"];

const MESSAGE_STATUSES: MessageStatus[] = [
  "SENT",
  "DELIVERED",
  "READ",
  "DELETED",
];

const USER_STATUSES = ["ONLINE", "OFFLINE", "AWAY", "BUSY"] as const;

function getRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function getString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function getNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

function getId(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value;
  }

  const record = getRecord(value);

  if (!record) {
    return undefined;
  }

  return getString(record.id, record._id);
}

function getArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function normalizeConversationType(value: unknown): ConversationType {
  if (
    typeof value === "string" &&
    CONVERSATION_TYPES.includes(value as ConversationType)
  ) {
    return value as ConversationType;
  }

  return "PRIVATE";
}

function normalizeMessageType(value: unknown): MessageType {
  if (
    typeof value === "string" &&
    MESSAGE_TYPES.includes(value as MessageType)
  ) {
    return value as MessageType;
  }

  return "TEXT";
}

function normalizeMessageStatus(value: unknown): MessageStatus {
  if (
    typeof value === "string" &&
    MESSAGE_STATUSES.includes(value as MessageStatus)
  ) {
    return value as MessageStatus;
  }

  return "SENT";
}

function normalizeUserStatus(value: unknown): FriendUser["status"] {
  if (
    typeof value === "string" &&
    USER_STATUSES.includes(value as (typeof USER_STATUSES)[number])
  ) {
    return value as FriendUser["status"];
  }

  return "OFFLINE" as FriendUser["status"];
}

export function normalizeChatUser(payload: unknown): FriendUser {
  const user = getRecord(payload);
  const id = getId(payload);

  if (!id) {
    throw new Error("Chat response contains an invalid user.");
  }

  return {
    id,
    username: getString(user?.username) ?? "Unknown user",

    email: getString(user?.email) ?? "",

    avatarUrl: getString(user?.avatarUrl) ?? null,

    bio: getString(user?.bio) ?? "",

    status: normalizeUserStatus(user?.status),

    lastSeenAt: getString(user?.lastSeenAt) ?? null,
  };
}

function normalizeReadReceipt(payload: unknown): MessageReadReceipt | null {
  const receipt = getRecord(payload);

  if (!receipt) {
    return null;
  }

  const userId = getId(receipt.user);
  const readAt = getString(receipt.readAt);

  if (!userId || !readAt) {
    return null;
  }

  return {
    user: userId,
    readAt,
  };
}

export function normalizeMessage(payload: unknown): ChatMessage {
  const message = getRecord(payload);

  if (!message) {
    throw new Error("Backend returned an invalid message.");
  }

  const id = getId(message);

  const conversationId = getId(message.conversation);

  const senderId = getId(message.sender);

  const createdAt = getString(message.createdAt);

  if (!id || !conversationId || !senderId || !createdAt) {
    throw new Error("Message response is missing required information.");
  }

  const readBy = getArray(message.readBy)
    .map(normalizeReadReceipt)
    .filter((receipt): receipt is MessageReadReceipt => receipt !== null);

  return {
    id,
    conversationId,

    sender: normalizeChatUser(message.sender),

    type: normalizeMessageType(message.type),

    content: getString(message.content) ?? "",

    mediaUrl: getString(message.mediaUrl) ?? null,

    clientMessageId: getString(message.clientMessageId) ?? null,

    status: normalizeMessageStatus(message.status),

    readBy,

    deletedAt: getString(message.deletedAt) ?? null,

    createdAt,

    updatedAt: getString(message.updatedAt) ?? createdAt,
  };
}

export function normalizeConversation(payload: unknown): Conversation {
  const conversation = getRecord(payload);

  if (!conversation) {
    throw new Error("Backend returned an invalid conversation.");
  }

  const id = getId(conversation);
  const createdBy = getId(conversation.createdBy);
  const createdAt = getString(conversation.createdAt);

  if (!id || !createdBy || !createdAt) {
    throw new Error("Conversation response is missing required information.");
  }

  const members = getArray(conversation.members).map(normalizeChatUser);

  const admins = getArray(conversation.admins).map(normalizeChatUser);

  const rawLastMessage = getRecord(conversation.lastMessage);

  return {
    id,

    type: normalizeConversationType(conversation.type),

    name: getString(conversation.name) ?? null,

    avatarUrl: getString(conversation.avatarUrl) ?? null,

    members,
    admins,
    createdBy,

    lastMessage: rawLastMessage ? normalizeMessage(rawLastMessage) : null,

    lastActivityAt: getString(conversation.lastActivityAt) ?? createdAt,

    createdAt,

    updatedAt: getString(conversation.updatedAt) ?? createdAt,
  };
}

function normalizePaginationMeta(payload: unknown, itemCount: number) {
  const meta = getRecord(payload);

  const page = getNumber(meta?.page, 1);
  const limit = getNumber(meta?.limit, Math.max(itemCount, 1));

  const total = getNumber(meta?.total, itemCount);

  const totalPages = getNumber(
    meta?.totalPages,
    Math.max(Math.ceil(total / limit), 1),
  );

  return {
    page,
    limit,
    total,
    totalPages,
  };
}

export function normalizeConversationList(
  payload: unknown,
): ConversationListResult {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid conversation list.");
  }

  const rawConversations = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.conversations)
      ? root.conversations
      : [];

  const conversations = rawConversations.map(normalizeConversation);

  return {
    conversations,

    meta: normalizePaginationMeta(root.meta, conversations.length),
  };
}

export function normalizeMessageList(payload: unknown): MessageListResult {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid message list.");
  }

  const rawMessages = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.messages)
      ? root.messages
      : [];

  const messages = rawMessages.map(normalizeMessage);

  return {
    messages,

    meta: normalizePaginationMeta(root.meta, messages.length),
  };
}
