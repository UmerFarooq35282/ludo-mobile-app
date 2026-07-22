import type { GamePlayer, GameToken, PlayerColor } from "@/types/game";

export const BOARD_GRID_SIZE = 15;
export const TRACK_LENGTH = 52;
export const FINISH_PROGRESS = 57;

export interface BoardCoordinate {
  row: number;
  column: number;
}

export const TRACK_COORDINATES: BoardCoordinate[] = [
  { row: 6, column: 1 },
  { row: 6, column: 2 },
  { row: 6, column: 3 },
  { row: 6, column: 4 },
  { row: 6, column: 5 },

  { row: 5, column: 6 },
  { row: 4, column: 6 },
  { row: 3, column: 6 },
  { row: 2, column: 6 },
  { row: 1, column: 6 },

  { row: 0, column: 6 },
  { row: 0, column: 7 },
  { row: 0, column: 8 },

  { row: 1, column: 8 },
  { row: 2, column: 8 },
  { row: 3, column: 8 },
  { row: 4, column: 8 },
  { row: 5, column: 8 },

  { row: 6, column: 9 },
  { row: 6, column: 10 },
  { row: 6, column: 11 },
  { row: 6, column: 12 },
  { row: 6, column: 13 },

  { row: 6, column: 14 },
  { row: 7, column: 14 },
  { row: 8, column: 14 },

  { row: 8, column: 13 },
  { row: 8, column: 12 },
  { row: 8, column: 11 },
  { row: 8, column: 10 },
  { row: 8, column: 9 },

  { row: 9, column: 8 },
  { row: 10, column: 8 },
  { row: 11, column: 8 },
  { row: 12, column: 8 },
  { row: 13, column: 8 },

  { row: 14, column: 8 },
  { row: 14, column: 7 },
  { row: 14, column: 6 },

  { row: 13, column: 6 },
  { row: 12, column: 6 },
  { row: 11, column: 6 },
  { row: 10, column: 6 },
  { row: 9, column: 6 },

  { row: 8, column: 5 },
  { row: 8, column: 4 },
  { row: 8, column: 3 },
  { row: 8, column: 2 },
  { row: 8, column: 1 },

  { row: 8, column: 0 },
  { row: 7, column: 0 },
  { row: 6, column: 0 },
];

export const COLOR_START_OFFSETS: Record<PlayerColor, number> = {
  RED: 0,
  GREEN: 13,
  YELLOW: 26,
  BLUE: 39,
};

export const SAFE_GLOBAL_POSITIONS = [0, 8, 13, 21, 26, 34, 39, 47] as const;

export const HOME_LANE_COORDINATES: Record<PlayerColor, BoardCoordinate[]> = {
  RED: [
    { row: 7, column: 1 },
    { row: 7, column: 2 },
    { row: 7, column: 3 },
    { row: 7, column: 4 },
    { row: 7, column: 5 },
  ],

  GREEN: [
    { row: 1, column: 7 },
    { row: 2, column: 7 },
    { row: 3, column: 7 },
    { row: 4, column: 7 },
    { row: 5, column: 7 },
  ],

  YELLOW: [
    { row: 7, column: 13 },
    { row: 7, column: 12 },
    { row: 7, column: 11 },
    { row: 7, column: 10 },
    { row: 7, column: 9 },
  ],

  BLUE: [
    { row: 13, column: 7 },
    { row: 12, column: 7 },
    { row: 11, column: 7 },
    { row: 10, column: 7 },
    { row: 9, column: 7 },
  ],
};

export const BASE_COORDINATES: Record<PlayerColor, BoardCoordinate[]> = {
  RED: [
    { row: 1, column: 1 },
    { row: 1, column: 4 },
    { row: 4, column: 1 },
    { row: 4, column: 4 },
  ],

  GREEN: [
    { row: 1, column: 10 },
    { row: 1, column: 13 },
    { row: 4, column: 10 },
    { row: 4, column: 13 },
  ],

  YELLOW: [
    { row: 10, column: 10 },
    { row: 10, column: 13 },
    { row: 13, column: 10 },
    { row: 13, column: 13 },
  ],

  BLUE: [
    { row: 10, column: 1 },
    { row: 10, column: 4 },
    { row: 13, column: 1 },
    { row: 13, column: 4 },
  ],
};

export const FINISH_COORDINATES: Record<PlayerColor, BoardCoordinate> = {
  RED: {
    row: 7,
    column: 6.25,
  },

  GREEN: {
    row: 6.25,
    column: 7,
  },

  YELLOW: {
    row: 7,
    column: 7.75,
  },

  BLUE: {
    row: 7.75,
    column: 7,
  },
};

export const BOARD_COLORS: Record<
  PlayerColor,
  {
    main: string;
    light: string;
    dark: string;
  }
> = {
  RED: {
    main: "#E5484D",
    light: "#FDEBEC",
    dark: "#B4232A",
  },

  GREEN: {
    main: "#30A46C",
    light: "#E9F9EE",
    dark: "#18794E",
  },

  YELLOW: {
    main: "#F5B700",
    light: "#FFF7D6",
    dark: "#946800",
  },

  BLUE: {
    main: "#3E63DD",
    light: "#EDF2FE",
    dark: "#2B4DB5",
  },
};

export function coordinateKey(coordinate: BoardCoordinate): string {
  return `${coordinate.row}:${coordinate.column}`;
}

export function getGlobalTrackPosition(
  color: PlayerColor,
  progress: number,
): number | null {
  if (!Number.isInteger(progress) || progress < 0 || progress >= TRACK_LENGTH) {
    return null;
  }

  return (COLOR_START_OFFSETS[color] + progress) % TRACK_LENGTH;
}

export function getTokenBoardCoordinate(
  player: GamePlayer,
  token: GameToken,
): BoardCoordinate {
  if (token.state === "BASE") {
    return (
      BASE_COORDINATES[player.color][token.tokenId] ??
      BASE_COORDINATES[player.color][0]
    );
  }

  if (token.state === "HOME" || token.progress >= FINISH_PROGRESS) {
    return FINISH_COORDINATES[player.color];
  }

  if (token.progress >= TRACK_LENGTH) {
    const laneIndex = token.progress - TRACK_LENGTH;

    return (
      HOME_LANE_COORDINATES[player.color][laneIndex] ??
      FINISH_COORDINATES[player.color]
    );
  }

  const globalPosition = getGlobalTrackPosition(player.color, token.progress);

  if (globalPosition === null) {
    return BASE_COORDINATES[player.color][token.tokenId];
  }

  return TRACK_COORDINATES[globalPosition];
}
