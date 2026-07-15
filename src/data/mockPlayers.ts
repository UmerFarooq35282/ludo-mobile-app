import type { Player } from "@/types/player";

export const MOCK_PLAYERS: Player[] = [
  {
    id: "player-1",
    name: "Ali Khan",
    coins: 3200,
    level: 18,
    isOnline: true,
    avatarGradient: ["#5B4BFF", "#8B7FFF"],
  },
  {
    id: "player-2",
    name: "Hamza",
    coins: 2800,
    level: 15,
    isOnline: true,
    avatarGradient: ["#FF7B42", "#FFB36B"],
  },
  {
    id: "player-3",
    name: "Ayesha",
    coins: 4100,
    level: 23,
    isOnline: true,
    avatarGradient: ["#10A36A", "#52D49D"],
  },
  {
    id: "player-4",
    name: "Usman",
    coins: 1900,
    level: 10,
    isOnline: false,
    avatarGradient: ["#687086", "#A8AFC0"],
  },
];
