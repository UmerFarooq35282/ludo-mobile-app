import type { GameMode, GamePlayer, GameRoom, PlayerColor } from "@/types/game";

export function getGameModeLabel(mode: GameMode): string {
  return mode === "TWO_PLAYER" ? "2 Players" : "4 Players";
}

export function getRequiredPlayerCount(mode: GameMode): number {
  return mode === "TWO_PLAYER" ? 2 : 4;
}

export function getCurrentGamePlayer(
  game: GameRoom,
  userId: string,
): GamePlayer | null {
  return game.players.find((player) => player.user.id === userId) ?? null;
}

export function isGameHost(game: GameRoom, userId: string): boolean {
  return game.host.id === userId;
}

export function isCurrentTurn(game: GameRoom, userId: string): boolean {
  return game.currentTurnUser?.id === userId;
}

export function areAllPlayersReady(game: GameRoom): boolean {
  return game.players.every((player) => player.status === "READY");
}

export function canStartGame(game: GameRoom, userId: string): boolean {
  return (
    game.status === "WAITING" &&
    isGameHost(game, userId) &&
    game.players.length === getRequiredPlayerCount(game.mode) &&
    areAllPlayersReady(game)
  );
}

export function getAvailableColors(game: GameRoom): PlayerColor[] {
  const allowedColors: PlayerColor[] =
    game.mode === "TWO_PLAYER"
      ? ["RED", "YELLOW"]
      : ["RED", "GREEN", "YELLOW", "BLUE"];

  const usedColors = new Set(game.players.map((player) => player.color));

  return allowedColors.filter((color) => !usedColors.has(color));
}
