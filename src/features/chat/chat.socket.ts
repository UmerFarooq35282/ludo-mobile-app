import { getSocket } from "@/services/socket/socket-client";

import { normalizeMessage } from "./chat.contract";

import type { ChatMessage, SendMessagePayload } from "@/types/chat";

interface SocketAcknowledgement {
  success: boolean;
  message?: string;
  data?: unknown;
}

function emitWithAcknowledgement(
  eventName: string,
  payload: unknown,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const socket = getSocket();

    if (!socket?.connected) {
      reject(new Error("Realtime connection is unavailable."));
      return;
    }

    const timeout = setTimeout(() => {
      reject(new Error("Socket request timed out."));
    }, 8000);

    socket.emit(
      eventName,
      payload,
      (acknowledgement: SocketAcknowledgement) => {
        clearTimeout(timeout);

        if (!acknowledgement?.success) {
          reject(
            new Error(acknowledgement?.message ?? "Socket operation failed."),
          );

          return;
        }

        resolve(acknowledgement.data);
      },
    );
  });
}

export async function joinConversation(conversationId: string): Promise<void> {
  await emitWithAcknowledgement("conversation:join", {
    conversationId,
  });
}

export function leaveConversation(conversationId: string): void {
  const socket = getSocket();

  socket?.emit("conversation:leave", {
    conversationId,
  });
}

export async function sendSocketMessage(
  conversationId: string,
  payload: SendMessagePayload,
): Promise<ChatMessage> {
  const data = await emitWithAcknowledgement("message:send", {
    conversationId,
    ...payload,
  });

  return normalizeMessage(data);
}

export async function markSocketMessageRead(
  messageId: string,
  conversationId: string,
): Promise<void> {
  await emitWithAcknowledgement("message:read", {
    messageId,
    conversationId,
  });
}

export function emitTypingStart(conversationId: string): void {
  getSocket()?.emit("typing:start", {
    conversationId,
  });
}

export function emitTypingStop(conversationId: string): void {
  getSocket()?.emit("typing:stop", {
    conversationId,
  });
}
