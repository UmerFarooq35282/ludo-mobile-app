import type Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";

export interface GameMode {
  id: string;
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof Ionicons>["name"];

  gradient: readonly [string, string];
  accentColor: string;

  badge?: string;
  disabled?: boolean;
}
