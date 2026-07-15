import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  icon: IoniconName;
  iconColor: string;
  iconBackground: string;
}

export const CURRENT_PLAYER = {
  id: "current-player",
  name: "Umer",
  coins: 2450,
  rank: "Silver II",
  level: 12,
};

export const DASHBOARD_STATS: DashboardStat[] = [
  {
    id: "games",
    label: "Games",
    value: "128",
    icon: "game-controller-outline",
    iconColor: "#5B4BFF",
    iconBackground: "#EEEAFE",
  },
  {
    id: "wins",
    label: "Wins",
    value: "76",
    icon: "trophy-outline",
    iconColor: "#E49713",
    iconBackground: "#FFF5D8",
  },
  {
    id: "win-rate",
    label: "Win rate",
    value: "59%",
    icon: "stats-chart-outline",
    iconColor: "#16A667",
    iconBackground: "#E4F8EF",
  },
];
