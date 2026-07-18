import { API_ROUTES } from "@/constants/api-routes";
import { apiClient } from "@/services/api/api-client";

import {
    normalizeMessage,
    normalizeMessageList,
} from "@/features/chat/chat.contract";

import type {
    ChatMessage,
    MessageListResult,
    SendMessagePayload,
} from "@/types/chat";

export async function getMessages(
  conversationId: string,
  page = 1,
  limit = 30,
): Promise<MessageListResult> {
  const response = await apiClient.get(
    API_ROUTES.MESSAGES.LIST(conversationId),
    {
      params: {
        page,
        limit,
      },
    },
  );

  return normalizeMessageList(response.data);
}

export async function sendMessageRequest(
  conversationId: string,
  payload: SendMessagePayload,
): Promise<ChatMessage> {
  const response = await apiClient.post(
    API_ROUTES.MESSAGES.SEND(conversationId),
    payload,
  );

  return normalizeMessage(response.data?.data ?? response.data);
}

export async function markMessageReadRequest(
  messageId: string,
): Promise<ChatMessage> {
  const response = await apiClient.patch(
    API_ROUTES.MESSAGES.READ(messageId),
    {},
  );

  return normalizeMessage(response.data?.data ?? response.data);
}

export async function deleteMessageRequest(messageId: string): Promise<void> {
  await apiClient.delete(API_ROUTES.MESSAGES.DELETE(messageId));
}
