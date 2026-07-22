import { normalizeGameRoom } from "@/features/game/game.contract";

import type { GameMode, GameStatus, GameVisibility } from "@/types/game";

import type {
    AcceptGameInviteResult,
    GameInvite,
    GameInviteGameSummary,
    GameInviteListResult,
    GameInviteStatus,
    GameInviteUser,
} from "@/types/game-invite";

type UnknownRecord = Record<string, unknown>;

const INVITE_STATUSES: GameInviteStatus[] = [
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "CANCELLED",
  "EXPIRED",
];

const GAME_MODES: GameMode[] = ["TWO_PLAYER", "FOUR_PLAYER"];

const GAME_VISIBILITIES: GameVisibility[] = ["PUBLIC", "PRIVATE"];

const GAME_STATUSES: GameStatus[] = [
  "WAITING",
  "STARTING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

function getRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function getString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function getNumber(value: unknown, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return fallback;
}

function getId(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  const record = getRecord(value);

  if (!record) {
    return undefined;
  }

  return getString(record.id, record._id);
}

function normalizeEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  if (typeof value === "string" && allowed.includes(value as T)) {
    return value as T;
  }

  return fallback;
}

function normalizeInviteUser(payload: unknown): GameInviteUser {
  const user = getRecord(payload);
  const id = getId(payload);

  if (!user || !id) {
    throw new Error("Invitation contains an invalid user.");
  }

  return {
    id,

    username: getString(user.username) ?? "Unknown player",

    avatarUrl: getString(user.avatarUrl) ?? null,

    status: getString(user.status) ?? "OFFLINE",
  };
}

function normalizeInviteGame(payload: unknown): GameInviteGameSummary {
  const game = getRecord(payload);
  const id = getId(payload);

  if (!game || !id) {
    throw new Error("Invitation contains an invalid game.");
  }

  const roomCode = getString(game.roomCode);

  if (!roomCode) {
    throw new Error("Invitation game is missing its room code.");
  }

  return {
    id,

    roomCode: roomCode.toUpperCase(),

    mode: normalizeEnum(game.mode, GAME_MODES, "TWO_PLAYER"),

    visibility: normalizeEnum(game.visibility, GAME_VISIBILITIES, "PRIVATE"),

    status: normalizeEnum(game.status, GAME_STATUSES, "WAITING"),
  };
}

export function normalizeGameInvite(payload: unknown): GameInvite {
  const invite = getRecord(payload);

  if (!invite) {
    throw new Error("Backend returned an invalid invitation.");
  }

  const id = getId(invite);
  const roomCode = getString(invite.roomCode);

  const expiresAt = getString(invite.expiresAt);

  const createdAt = getString(invite.createdAt);

  if (!id || !roomCode || !expiresAt || !createdAt) {
    throw new Error("Invitation response is missing required information.");
  }

  return {
    id,

    sender: normalizeInviteUser(invite.sender),

    recipient: normalizeInviteUser(invite.recipient),

    game: normalizeInviteGame(invite.game),

    roomCode: roomCode.toUpperCase(),

    status: normalizeEnum(invite.status, INVITE_STATUSES, "PENDING"),

    expiresAt,

    respondedAt: getString(invite.respondedAt) ?? null,

    cancelledAt: getString(invite.cancelledAt) ?? null,

    createdAt,

    updatedAt: getString(invite.updatedAt) ?? createdAt,
  };
}

export function normalizeGameInviteList(
  payload: unknown,
): GameInviteListResult {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid invitation list.");
  }

  const rawInvitations = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.invitations)
      ? root.invitations
      : [];

  const invitations = rawInvitations.map(normalizeGameInvite);

  const meta = getRecord(root.meta);

  const page = getNumber(meta?.page, 1);

  const limit = getNumber(meta?.limit, Math.max(invitations.length, 1));

  const total = getNumber(meta?.total, invitations.length);

  return {
    invitations,

    meta: {
      page,
      limit,
      total,

      totalPages: getNumber(
        meta?.totalPages,
        Math.max(Math.ceil(total / limit), 1),
      ),
    },
  };
}

export function normalizeAcceptGameInviteResult(
  payload: unknown,
): AcceptGameInviteResult {
  const result = getRecord(payload);

  if (!result) {
    throw new Error("Backend returned an invalid invitation result.");
  }

  return {
    invite: normalizeGameInvite(result.invite),

    game: normalizeGameRoom(result.game),
  };
}
