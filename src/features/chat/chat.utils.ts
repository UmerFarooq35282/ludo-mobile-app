import type { Conversation } from "@/types/chat";
import type { FriendUser } from "@/types/friend";

export function getOtherConversationMember(
  conversation: Conversation,
  currentUserId: string,
): FriendUser | null {
  return (
    conversation.members.find((member) => member.id !== currentUserId) ?? null
  );
}

export function getConversationTitle(
  conversation: Conversation,
  currentUserId: string,
): string {
  if (conversation.type === "GROUP") {
    return conversation.name ?? "Unnamed group";
  }

  return (
    getOtherConversationMember(conversation, currentUserId)?.username ??
    "Unknown player"
  );
}

export function getConversationAvatar(
  conversation: Conversation,
  currentUserId: string,
): string | null {
  if (conversation.type === "GROUP") {
    return conversation.avatarUrl;
  }

  return (
    getOtherConversationMember(conversation, currentUserId)?.avatarUrl ?? null
  );
}

export function getConversationStatus(
  conversation: Conversation,
  currentUserId: string,
): FriendUser["status"] {
  if (conversation.type === "GROUP") {
    return "OFFLINE";
  }

  return (
    getOtherConversationMember(conversation, currentUserId)?.status ?? "OFFLINE"
  );
}

export function getLastMessagePreview(conversation: Conversation): string {
  const message = conversation.lastMessage;

  if (!message) {
    return "Start a conversation";
  }

  if (message.deletedAt || message.status === "DELETED") {
    return "Message deleted";
  }

  if (message.type === "IMAGE") {
    return "📷 Photo";
  }

  if (message.type === "VOICE") {
    return "🎤 Voice message";
  }

  return message.content || "New message";
}

export function formatConversationTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();

  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return date.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
  });
}
