import type { Href } from "expo-router";

export const ROUTES = {
  LOGIN: "/(auth)/login",
  REGISTER: "/(auth)/register",
  HOME: "/(tabs)",
} as const satisfies Record<string, Href>;
