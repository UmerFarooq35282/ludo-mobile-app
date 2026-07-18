import type { FriendUser } from "@/types/friend";

export type ConversationType = "PRIVATE" | "GROUP";

export type MessageType = "TEXT" | "IMAGE" | "VOICE" | "SYSTEM";

export type MessageStatus = "SENT" | "DELIVERED" | "READ" | "DELETED";

export interface MessageReadReceipt {
  user: string;
  readAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  sender: FriendUser;
  type: MessageType;
  content: string;
  mediaUrl: string | null;
  clientMessageId: string | null;
  status: MessageStatus;
  readBy: MessageReadReceipt[];
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  avatarUrl: string | null;
  members: FriendUser[];
  admins: FriendUser[];
  createdBy: string;
  lastMessage: ChatMessage | null;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationListResult {
  conversations: Conversation[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface MessageListResult {
  messages: ChatMessage[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SendMessagePayload {
  type?: MessageType;
  content?: string;
  mediaUrl?: string | null;
  clientMessageId?: string;
}

export interface CreatePrivateConversationPayload {
  memberId: string;
}
