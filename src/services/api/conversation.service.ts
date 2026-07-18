import { API_ROUTES } from "@/constants/api-routes";
import { apiClient } from "@/services/api/api-client";

import {
    normalizeConversation,
    normalizeConversationList,
} from "@/features/chat/chat.contract";

import type { Conversation, ConversationListResult } from "@/types/chat";

export async function createPrivateConversation(
  memberId: string,
): Promise<Conversation> {
  const response = await apiClient.post(API_ROUTES.CONVERSATIONS.PRIVATE, {
    memberId,
  });

  return normalizeConversation(response.data?.data ?? response.data);
}

export async function getConversations(
  page = 1,
  limit = 20,
): Promise<ConversationListResult> {
  const response = await apiClient.get(API_ROUTES.CONVERSATIONS.LIST, {
    params: {
      page,
      limit,
    },
  });

  return normalizeConversationList(response.data);
}

export async function getConversation(
  conversationId: string,
): Promise<Conversation> {
  const response = await apiClient.get(
    API_ROUTES.CONVERSATIONS.DETAILS(conversationId),
  );

  return normalizeConversation(response.data?.data ?? response.data);
}
