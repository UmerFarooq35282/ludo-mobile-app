import {
    normalizeAcceptGameInviteResult,
    normalizeGameInvite,
    normalizeGameInviteList,
} from "@/features/game-invite/gameInvite.contract";

import { apiClient } from "@/services/api/api-client";

import { API_ROUTES } from "@/constants/api-routes";

import type {
    AcceptGameInvitePayload,
    AcceptGameInviteResult,
    CreateGameInvitePayload,
    GameInvite,
    GameInviteListResult,
} from "@/types/game-invite";

function normalizeRoomCode(roomCode: string): string {
  return roomCode.trim().toUpperCase();
}

export async function createGameInviteRequest(
  payload: CreateGameInvitePayload,
): Promise<GameInvite> {
  const response = await apiClient.post(API_ROUTES.GAME_INVITES.CREATE, {
    recipientId: payload.recipientId,

    roomCode: normalizeRoomCode(payload.roomCode),
  });

  return normalizeGameInvite(response.data?.data ?? response.data);
}

export async function getReceivedGameInvitesRequest(
  page = 1,
  limit = 20,
): Promise<GameInviteListResult> {
  const response = await apiClient.get(API_ROUTES.GAME_INVITES.RECEIVED, {
    params: {
      page,
      limit,
    },
  });

  return normalizeGameInviteList(response.data);
}

export async function getSentGameInvitesRequest(
  page = 1,
  limit = 20,
): Promise<GameInviteListResult> {
  const response = await apiClient.get(API_ROUTES.GAME_INVITES.SENT, {
    params: {
      page,
      limit,
    },
  });

  return normalizeGameInviteList(response.data);
}

export async function acceptGameInviteRequest(
  inviteId: string,
  payload: AcceptGameInvitePayload = {},
): Promise<AcceptGameInviteResult> {
  const response = await apiClient.post(
    API_ROUTES.GAME_INVITES.ACCEPT(inviteId),
    payload,
  );

  return normalizeAcceptGameInviteResult(response.data?.data ?? response.data);
}

export async function declineGameInviteRequest(
  inviteId: string,
): Promise<GameInvite> {
  const response = await apiClient.post(
    API_ROUTES.GAME_INVITES.DECLINE(inviteId),
    {},
  );

  return normalizeGameInvite(response.data?.data ?? response.data);
}

export async function cancelGameInviteRequest(
  inviteId: string,
): Promise<GameInvite> {
  const response = await apiClient.post(
    API_ROUTES.GAME_INVITES.CANCEL(inviteId),
    {},
  );

  return normalizeGameInvite(response.data?.data ?? response.data);
}
