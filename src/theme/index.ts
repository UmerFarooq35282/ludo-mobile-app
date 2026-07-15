import { Platform } from "react-native";

export const COLORS = {
  primary: "#5B4BFF",
  primaryDark: "#3929D9",
  primaryLight: "#EEEAFE",

  secondary: "#FF8A34",
  success: "#16A667",
  danger: "#E5484D",
  warning: "#F2A93B",

  background: "#F5F7FB",
  surface: "#FFFFFF",
  surfaceMuted: "#F0F2F7",

  textPrimary: "#151823",
  textSecondary: "#687086",
  textMuted: "#9BA2B3",
  white: "#FFFFFF",

  border: "#E6E9F0",
  overlay: "rgba(15, 23, 42, 0.45)",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  round: 999,
} as const;

export const LAYOUT = {
  maxContentWidth: 1100,
  minimumTouchSize: 44,
} as const;

export const SHADOWS = {
  card:
    Platform.select({
      ios: {
        shadowColor: "#172033",
        shadowOffset: {
          width: 0,
          height: 8,
        },
        shadowOpacity: 0.08,
        shadowRadius: 18,
      },

      android: {
        elevation: 5,
      },

      default: {},
    }) ?? {},

  small:
    Platform.select({
      ios: {
        shadowColor: "#172033",
        shadowOffset: {
          width: 0,
          height: 3,
        },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },

      android: {
        elevation: 2,
      },

      default: {},
    }) ?? {},
} as const;
