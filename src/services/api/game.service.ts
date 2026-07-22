import {
    normalizeGameList,
    normalizeGameRoom,
} from "@/features/game/game.contract";

import { API_ROUTES } from "@/constants/api-routes";
import { apiClient } from "@/services/api/api-client";

import type {
    CreateGamePayload,
    GameListResult,
    GameRoom,
    JoinGamePayload,
    MatchmakingPayload,
} from "@/types/game";

function normalizeRoomCode(roomCode: string): string {
  return roomCode.trim().toUpperCase();
}

export async function createGameRequest(
  payload: CreateGamePayload,
): Promise<GameRoom> {
  const response = await apiClient.post(API_ROUTES.GAMES.CREATE, payload);

  return normalizeGameRoom(response.data?.data ?? response.data);
}
export async function findMatchRequest(
  payload: MatchmakingPayload,
): Promise<GameRoom> {
  const response = await apiClient.post(API_ROUTES.GAMES.MATCHMAKING, payload);

  return normalizeGameRoom(response.data?.data ?? response.data);
}
export async function joinGameRequest(
  payload: JoinGamePayload,
): Promise<GameRoom> {
  const response = await apiClient.post(API_ROUTES.GAMES.JOIN, {
    ...payload,

    roomCode: normalizeRoomCode(payload.roomCode),
  });

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function getMyGamesRequest(
  page = 1,
  limit = 20,
): Promise<GameListResult> {
  const response = await apiClient.get(API_ROUTES.GAMES.MINE, {
    params: {
      page,
      limit,
    },
  });

  return normalizeGameList(response.data);
}

export async function getGameRequest(roomCode: string): Promise<GameRoom> {
  const response = await apiClient.get(
    API_ROUTES.GAMES.DETAILS(normalizeRoomCode(roomCode)),
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function setGameReadyRequest(
  roomCode: string,
  ready: boolean,
): Promise<GameRoom> {
  const response = await apiClient.patch(
    API_ROUTES.GAMES.READY(normalizeRoomCode(roomCode)),
    {
      ready,
    },
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function startGameRequest(roomCode: string): Promise<GameRoom> {
  const response = await apiClient.post(
    API_ROUTES.GAMES.START(normalizeRoomCode(roomCode)),
    {},
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function rollDiceRequest(roomCode: string): Promise<GameRoom> {
  const response = await apiClient.post(
    API_ROUTES.GAMES.ROLL(normalizeRoomCode(roomCode)),
    {},
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function moveTokenRequest(
  roomCode: string,
  tokenId: number,
): Promise<GameRoom> {
  const response = await apiClient.post(
    API_ROUTES.GAMES.MOVE(normalizeRoomCode(roomCode)),
    {
      tokenId,
    },
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}

export async function leaveGameRequest(roomCode: string): Promise<GameRoom> {
  const response = await apiClient.post(
    API_ROUTES.GAMES.LEAVE(normalizeRoomCode(roomCode)),
    {},
  );

  return normalizeGameRoom(response.data?.data ?? response.data);
}
