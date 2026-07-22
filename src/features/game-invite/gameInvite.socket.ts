import {
  normalizeAcceptGameInviteResult,
  normalizeGameInvite,
} from "@/features/game-invite/gameInvite.contract";

import { getSocket } from "@/services/socket/socket-client";

import type { PlayerColor } from "@/types/game";

import type { AcceptGameInviteResult, GameInvite } from "@/types/game-invite";

interface SocketAcknowledgement {
  success: boolean;
  message?: string;
  code?: string;
  data?: unknown;
}

const SOCKET_EVENTS = {
  GAME_INVITE_SEND: "game-invite:send",

  GAME_INVITE_RECEIVED: "game-invite:received",

  GAME_INVITE_ACCEPT: "game-invite:accept",

  GAME_INVITE_ACCEPTED: "game-invite:accepted",

  GAME_INVITE_DECLINE: "game-invite:decline",

  GAME_INVITE_DECLINED: "game-invite:declined",

  GAME_INVITE_CANCEL: "game-invite:cancel",

  GAME_INVITE_CANCELLED: "game-invite:cancelled",

  GAME_INVITE_UPDATED: "game-invite:updated",
} as const;

const ACKNOWLEDGEMENT_TIMEOUT = 10_000;

function getConnectedSocket() {
  const socket = getSocket();

  if (!socket?.connected) {
    throw new Error("Realtime invitation connection is unavailable.");
  }

  return socket;
}

function emitInvitationEvent<T>(
  eventName: string,
  payload: Record<string, unknown>,
  normalize: (value: unknown) => T,
): Promise<T> {
  console.log("eventName: gameInvite.socket.ts", eventName);
  console.log("payload: gameInvite.socket.ts", payload);

  return new Promise((resolve, reject) => {
    let socket;

    try {
      socket = getConnectedSocket();
    } catch (error) {
      reject(error);
      return;
    }

    const timeout = setTimeout(() => {
      reject(new Error("The invitation request timed out."));
    }, ACKNOWLEDGEMENT_TIMEOUT);

    socket.emit(
      eventName,
      payload,
      (acknowledgement: SocketAcknowledgement | undefined) => {
        clearTimeout(timeout);

        if (!acknowledgement?.success) {
          reject(
            new Error(
              acknowledgement?.message ?? "The invitation operation failed.",
            ),
          );

          return;
        }

        try {
          resolve(normalize(acknowledgement.data));
        } catch (error) {
          reject(error);
        }
      },
    );
  });
}

export function sendGameInviteSocket(
  recipientId: string,
  roomCode: string,
): Promise<GameInvite> {
  console.log("recipientId:", recipientId);
  console.log("roomCode:", roomCode);

  return emitInvitationEvent(
    SOCKET_EVENTS.GAME_INVITE_SEND,
    {
      recipientId: recipientId.trim(),

      roomCode: roomCode.trim().toUpperCase(),
    },
    normalizeGameInvite,
  );
}

export function acceptGameInviteSocket(
  inviteId: string,
  preferredColor?: PlayerColor,
): Promise<AcceptGameInviteResult> {
  return emitInvitationEvent(
    SOCKET_EVENTS.GAME_INVITE_ACCEPT,
    {
      inviteId,

      ...(preferredColor
        ? {
            preferredColor,
          }
        : {}),
    },
    normalizeAcceptGameInviteResult,
  );
}

export function declineGameInviteSocket(inviteId: string): Promise<GameInvite> {
  return emitInvitationEvent(
    SOCKET_EVENTS.GAME_INVITE_DECLINE,
    {
      inviteId,
    },
    normalizeGameInvite,
  );
}

export function cancelGameInviteSocket(inviteId: string): Promise<GameInvite> {
  return emitInvitationEvent(
    SOCKET_EVENTS.GAME_INVITE_CANCEL,
    {
      inviteId,
    },
    normalizeGameInvite,
  );
}

function subscribeToInviteEvent(
  eventName: string,
  callback: (invite: GameInvite) => void,
): () => void {
  const socket = getSocket();

  if (!socket) {
    return () => undefined;
  }

  function handleInvitation(payload: unknown): void {
    try {
      callback(normalizeGameInvite(payload));
    } catch (error) {
      console.error("Invalid invitation socket payload:", error);
    }
  }

  socket.on(eventName, handleInvitation);

  return () => {
    socket.off(eventName, handleInvitation);
  };
}

export function subscribeToReceivedGameInvites(
  callback: (invite: GameInvite) => void,
): () => void {
  return subscribeToInviteEvent(SOCKET_EVENTS.GAME_INVITE_RECEIVED, callback);
}

export function subscribeToUpdatedGameInvites(
  callback: (invite: GameInvite) => void,
): () => void {
  return subscribeToInviteEvent(SOCKET_EVENTS.GAME_INVITE_UPDATED, callback);
}

export function subscribeToDeclinedGameInvites(
  callback: (invite: GameInvite) => void,
): () => void {
  return subscribeToInviteEvent(SOCKET_EVENTS.GAME_INVITE_DECLINED, callback);
}

export function subscribeToCancelledGameInvites(
  callback: (invite: GameInvite) => void,
): () => void {
  return subscribeToInviteEvent(SOCKET_EVENTS.GAME_INVITE_CANCELLED, callback);
}

export function subscribeToAcceptedGameInvites(
  callback: (result: AcceptGameInviteResult) => void,
): () => void {
  const socket = getSocket();

  if (!socket) {
    return () => undefined;
  }

  function handleAcceptedInvite(payload: unknown): void {
    try {
      callback(normalizeAcceptGameInviteResult(payload));
    } catch (error) {
      console.error("Invalid accepted-invitation payload:", error);
    }
  }

  socket.on(SOCKET_EVENTS.GAME_INVITE_ACCEPTED, handleAcceptedInvite);

  return () => {
    socket.off(SOCKET_EVENTS.GAME_INVITE_ACCEPTED, handleAcceptedInvite);
  };
}
