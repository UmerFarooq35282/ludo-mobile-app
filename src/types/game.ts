export type GameMode = "TWO_PLAYER" | "FOUR_PLAYER";

export type GameVisibility = "PUBLIC" | "PRIVATE";

export type GameStatus =
  | "WAITING"
  | "STARTING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type GamePlayerStatus =
  | "JOINED"
  | "READY"
  | "PLAYING"
  | "DISCONNECTED"
  | "LEFT"
  | "WINNER";

export type PlayerColor = "RED" | "GREEN" | "YELLOW" | "BLUE";

export type TokenState = "BASE" | "ACTIVE" | "HOME";

export interface GameUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  status: "ONLINE" | "OFFLINE" | "AWAY" | "BUSY";
}

export interface GameToken {
  tokenId: number;
  state: TokenState;
  progress: number;
}

export interface GamePlayer {
  user: GameUser;
  color: PlayerColor;
  status: GamePlayerStatus;
  turnOrder: number;
  consecutiveSixes: number;
  tokens: GameToken[];
}

export interface GameDice {
  value: number | null;
  rolledBy: string | null;
  rolledAt: string | null;
  canRoll: boolean;
  movableTokenIds: number[];
}

export interface GameLastRoll {
  value: number | null;
  rolledBy: string | null;
  rolledAt: string | null;
  forfeited: boolean;
}

export interface GameRoom {
  id: string;
  roomCode: string;
  host: GameUser;
  mode: GameMode;
  visibility: GameVisibility;
  status: GameStatus;
  players: GamePlayer[];
  currentTurnUser: GameUser | null;
  dice: GameDice;
  lastRoll: GameLastRoll;
  winner: GameUser | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface GameListResult {
  games: GameRoom[];
  meta: PaginationMeta;
}

export interface CreateGamePayload {
  mode: GameMode;
  visibility?: GameVisibility;
  preferredColor?: PlayerColor;
}

export interface JoinGamePayload {
  roomCode: string;
  preferredColor?: PlayerColor;
}

export interface MatchmakingPayload {
  mode: GameMode;
  preferredColor?: PlayerColor;
}
