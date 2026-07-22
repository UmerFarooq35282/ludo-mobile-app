import { normalizeGameRoom } from "@/features/game/game.contract";

import { getSocket } from "@/services/socket/socket-client";

import type { GameRoom } from "@/types/game";

interface GameSocketAcknowledgement {
  success: boolean;
  message?: string;
  code?: string;
  data?: unknown;
}

type AppSocket = NonNullable<ReturnType<typeof getSocket>>;

const SOCKET_EVENTS = {
  CONNECT: "connect",
  CONNECT_ERROR: "connect_error",

  GAME_JOIN: "game:join",
  GAME_READY: "game:ready",
  GAME_START: "game:start",
  GAME_UPDATED: "game:updated",
  GAME_LEAVE: "game:leave",

  DICE_ROLL: "dice:roll",
  TOKEN_MOVE: "token:move",
} as const;

const CONNECTION_TIMEOUT = 8_000;
const ACKNOWLEDGEMENT_TIMEOUT = 10_000;

function normalizeRoomCode(roomCode: string): string {
  return roomCode.trim().toUpperCase();
}

async function getConnectedSocket(): Promise<AppSocket> {
  const socket = getSocket();

  if (!socket) {
    throw new Error("The authenticated realtime connection is unavailable.");
  }

  if (socket.connected) {
    return socket;
  }

  return new Promise<AppSocket>((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();

      reject(new Error("Unable to connect to the realtime game server."));
    }, CONNECTION_TIMEOUT);

    function cleanup(): void {
      clearTimeout(timeout);

      socket?.off(SOCKET_EVENTS.CONNECT, handleConnect);

      socket?.off(SOCKET_EVENTS.CONNECT_ERROR, handleConnectionError);
    }

    function handleConnect(): void {
      cleanup();
      resolve(socket as AppSocket);
    }

    function handleConnectionError(error: Error): void {
      cleanup();

      reject(
        new Error(
          error?.message || "Unable to connect to the realtime game server.",
        ),
      );
    }

    socket.once(SOCKET_EVENTS.CONNECT, handleConnect);

    socket.once(SOCKET_EVENTS.CONNECT_ERROR, handleConnectionError);
  });
}

async function emitGameEvent(
  eventName: string,
  payload: Record<string, unknown>,
): Promise<GameRoom> {
  const socket = await getConnectedSocket();

  return new Promise<GameRoom>((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("The realtime game request timed out."));
    }, ACKNOWLEDGEMENT_TIMEOUT);

    socket.emit(
      eventName,
      payload,
      (acknowledgement: GameSocketAcknowledgement | undefined) => {
        clearTimeout(timeout);

        if (!acknowledgement?.success) {
          reject(
            new Error(acknowledgement?.message || "The game operation failed."),
          );

          return;
        }

        try {
          const game = normalizeGameRoom(acknowledgement.data);

          resolve(game);
        } catch (error) {
          reject(error);
        }
      },
    );
  });
}

export function subscribeToGameUpdates(
  callback: (game: GameRoom) => void,
): () => void {
  const socket = getSocket();

  if (!socket) {
    return () => undefined;
  }

  function handleGameUpdate(payload: unknown): void {
    try {
      const game = normalizeGameRoom(payload);

      callback(game);
    } catch (error) {
      console.error("Invalid game socket update:", error);
    }
  }

  socket.on(SOCKET_EVENTS.GAME_UPDATED, handleGameUpdate);

  return () => {
    socket.off(SOCKET_EVENTS.GAME_UPDATED, handleGameUpdate);
  };
}

export function joinGameSocket(roomCode: string): Promise<GameRoom> {
  return emitGameEvent(SOCKET_EVENTS.GAME_JOIN, {
    roomCode: normalizeRoomCode(roomCode),
  });
}

export function setGameReadySocket(
  roomCode: string,
  ready: boolean,
): Promise<GameRoom> {
  return emitGameEvent(SOCKET_EVENTS.GAME_READY, {
    roomCode: normalizeRoomCode(roomCode),

    ready,
  });
}

export function startGameSocket(roomCode: string): Promise<GameRoom> {
  return emitGameEvent(SOCKET_EVENTS.GAME_START, {
    roomCode: normalizeRoomCode(roomCode),
  });
}

export function rollDiceSocket(roomCode: string): Promise<GameRoom> {
  return emitGameEvent(SOCKET_EVENTS.DICE_ROLL, {
    roomCode: normalizeRoomCode(roomCode),
  });
}

export function moveTokenSocket(
  roomCode: string,
  tokenId: number,
): Promise<GameRoom> {
  if (!Number.isInteger(tokenId)) {
    return Promise.reject(new Error("A valid token ID is required."));
  }

  return emitGameEvent(SOCKET_EVENTS.TOKEN_MOVE, {
    roomCode: normalizeRoomCode(roomCode),

    tokenId,
  });
}

export function leaveGameSocket(roomCode: string): Promise<GameRoom> {
  return emitGameEvent(SOCKET_EVENTS.GAME_LEAVE, {
    roomCode: normalizeRoomCode(roomCode),
  });
}
