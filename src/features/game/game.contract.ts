import type {
    GameDice,
    GameLastRoll,
    GameListResult,
    GameMode,
    GamePlayer,
    GamePlayerStatus,
    GameRoom,
    GameStatus,
    GameToken,
    GameUser,
    GameVisibility,
    PlayerColor,
    TokenState,
} from "@/types/game";

type UnknownRecord = Record<string, unknown>;

const GAME_MODES: GameMode[] = ["TWO_PLAYER", "FOUR_PLAYER"];

const GAME_VISIBILITIES: GameVisibility[] = ["PUBLIC", "PRIVATE"];

const GAME_STATUSES: GameStatus[] = [
  "WAITING",
  "STARTING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
];

const PLAYER_STATUSES: GamePlayerStatus[] = [
  "JOINED",
  "READY",
  "PLAYING",
  "DISCONNECTED",
  "LEFT",
  "WINNER",
];

const PLAYER_COLORS: PlayerColor[] = ["RED", "GREEN", "YELLOW", "BLUE"];

const TOKEN_STATES: TokenState[] = ["BASE", "ACTIVE", "HOME"];

const USER_STATUSES = ["ONLINE", "OFFLINE", "AWAY", "BUSY"] as const;

function getRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function getArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function getString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function getNumber(value: unknown, fallback = 0): number {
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

function getBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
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

export function normalizeGameUser(payload: unknown): GameUser {
  const user = getRecord(payload);
  const id = getId(payload);

  if (!id) {
    throw new Error("Game response contains an invalid user.");
  }

  return {
    id,

    username: getString(user?.username) ?? "Unknown player",

    avatarUrl: getString(user?.avatarUrl) ?? null,

    status: normalizeEnum(user?.status, USER_STATUSES, "OFFLINE"),
  };
}

function normalizeToken(payload: unknown): GameToken {
  const token = getRecord(payload);

  if (!token) {
    throw new Error("Game response contains an invalid token.");
  }

  return {
    tokenId: getNumber(token.tokenId),

    state: normalizeEnum(token.state, TOKEN_STATES, "BASE"),

    progress: getNumber(token.progress, -1),
  };
}

function normalizePlayer(payload: unknown): GamePlayer {
  const player = getRecord(payload);

  if (!player) {
    throw new Error("Game response contains an invalid player.");
  }

  return {
    user: normalizeGameUser(player.user),

    color: normalizeEnum(player.color, PLAYER_COLORS, "RED"),

    status: normalizeEnum(player.status, PLAYER_STATUSES, "JOINED"),

    turnOrder: getNumber(player.turnOrder),

    consecutiveSixes: getNumber(player.consecutiveSixes),

    tokens: getArray(player.tokens).map(normalizeToken),
  };
}

function normalizeDice(payload: unknown): GameDice {
  const dice = getRecord(payload);

  return {
    value: typeof dice?.value === "number" ? dice.value : null,

    rolledBy: getId(dice?.rolledBy) ?? null,

    rolledAt: getString(dice?.rolledAt) ?? null,

    canRoll: getBoolean(dice?.canRoll, true),

    movableTokenIds: getArray(dice?.movableTokenIds)
      .map((value) => getNumber(value, -1))
      .filter((value) => value >= 0),
  };
}

function normalizeLastRoll(payload: unknown): GameLastRoll {
  const lastRoll = getRecord(payload);

  return {
    value: typeof lastRoll?.value === "number" ? lastRoll.value : null,

    rolledBy: getId(lastRoll?.rolledBy) ?? null,

    rolledAt: getString(lastRoll?.rolledAt) ?? null,

    forfeited: getBoolean(lastRoll?.forfeited),
  };
}

export function normalizeGameRoom(payload: unknown): GameRoom {
  const game = getRecord(payload);

  if (!game) {
    throw new Error("Backend returned an invalid game.");
  }

  const id = getId(game);
  const roomCode = getString(game.roomCode);

  const createdAt = getString(game.createdAt);

  if (!id || !roomCode || !createdAt) {
    throw new Error("Game response is missing required information.");
  }

  const host = normalizeGameUser(game.host);

  const currentTurnUser = game.currentTurnUser
    ? normalizeGameUser(game.currentTurnUser)
    : null;

  const winner = game.winner ? normalizeGameUser(game.winner) : null;

  return {
    id,
    roomCode: roomCode.toUpperCase(),

    host,

    mode: normalizeEnum(game.mode, GAME_MODES, "TWO_PLAYER"),

    visibility: normalizeEnum(game.visibility, GAME_VISIBILITIES, "PRIVATE"),

    status: normalizeEnum(game.status, GAME_STATUSES, "WAITING"),

    players: getArray(game.players).map(normalizePlayer),

    currentTurnUser,

    dice: normalizeDice(game.dice),

    lastRoll: normalizeLastRoll(game.lastRoll),

    winner,

    startedAt: getString(game.startedAt) ?? null,

    completedAt: getString(game.completedAt) ?? null,

    createdAt,

    updatedAt: getString(game.updatedAt) ?? createdAt,
  };
}

function normalizePaginationMeta(payload: unknown, itemCount: number) {
  const meta = getRecord(payload);

  const page = getNumber(meta?.page, 1);

  const limit = getNumber(meta?.limit, Math.max(itemCount, 1));

  const total = getNumber(meta?.total, itemCount);

  const totalPages = getNumber(
    meta?.totalPages,
    Math.max(Math.ceil(total / limit), 1),
  );

  return {
    page,
    limit,
    total,
    totalPages,
  };
}

export function normalizeGameList(payload: unknown): GameListResult {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid game list.");
  }

  const rawGames = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.games)
      ? root.games
      : [];

  const games = rawGames.map(normalizeGameRoom);

  return {
    games,

    meta: normalizePaginationMeta(root.meta, games.length),
  };
}
