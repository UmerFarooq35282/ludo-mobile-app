export interface Player {
  id: string;
  name: string;
  coins: number;
  level: number;
  isOnline: boolean;

  avatarGradient: readonly [string, string];
}
