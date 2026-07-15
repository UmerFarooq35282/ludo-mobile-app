import type { GameMode } from "@/types/game-mode";

export const GAME_MODES: GameMode[] = [
  {
    id: "quick-match",
    title: "Quick Match",
    subtitle: "Find an opponent",
    icon: "flash-outline",
    gradient: ["#F3F0FF", "#E4DEFF"],
    accentColor: "#5B4BFF",
  },
  {
    id: "private-room",
    title: "Private Room",
    subtitle: "Play with friends",
    icon: "people-outline",
    gradient: ["#FFF4E8", "#FFE1BF"],
    accentColor: "#F47C20",
  },
  {
    id: "computer",
    title: "Vs Computer",
    subtitle: "Practice your skills",
    icon: "hardware-chip-outline",
    gradient: ["#EAF9F2", "#CFF2E1"],
    accentColor: "#16A667",
  },
  {
    id: "tournament",
    title: "Tournament",
    subtitle: "Compete and win",
    icon: "trophy-outline",
    gradient: ["#FFF7DA", "#FFEBA7"],
    accentColor: "#D99400",
    badge: "Soon",
    disabled: true,
  },
];
