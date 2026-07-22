import type {
    GameMode,
    GameRoom,
    GameStatus,
    GameVisibility,
    PlayerColor,
} from "@/types/game";

export type GameInviteStatus =
  | "PENDING"
  | "ACCEPTED"
  | "DECLINED"
  | "CANCELLED"
  | "EXPIRED";

export interface GameInviteUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  status: string;
}

export interface GameInviteGameSummary {
  id: string;
  roomCode: string;
  mode: GameMode;
  visibility: GameVisibility;
  status: GameStatus;
}

export interface GameInvite {
  id: string;

  sender: GameInviteUser;
  recipient: GameInviteUser;

  game: GameInviteGameSummary;

  roomCode: string;
  status: GameInviteStatus;

  expiresAt: string;
  respondedAt: string | null;
  cancelledAt: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface GameInvitePaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GameInviteListResult {
  invitations: GameInvite[];
  meta: GameInvitePaginationMeta;
}

export interface CreateGameInvitePayload {
  recipientId: string;
  roomCode: string;
}

export interface AcceptGameInvitePayload {
  preferredColor?: PlayerColor;
}

export interface AcceptGameInviteResult {
  invite: GameInvite;
  game: GameRoom;
}
export interface InviteableGameFriend {
  id: string;
  username: string;
  avatarUrl: string | null;
  status: string;
}
