import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { GameMode } from "@/types/game-mode";

interface GameModeCardProps {
  mode: GameMode;
  width: number;
  onPress: (mode: GameMode) => void;
}

export function GameModeCard({ mode, width, onPress }: GameModeCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${mode.title}. ${mode.subtitle}`}
      disabled={mode.disabled}
      onPress={() => onPress(mode)}
      style={({ pressed }) => [
        styles.wrapper,
        {
          width,
        },
        pressed && !mode.disabled && styles.pressed,
        mode.disabled && styles.disabled,
      ]}
    >
      <LinearGradient
        colors={mode.gradient}
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 1,
        }}
        style={styles.card}
      >
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: `${mode.accentColor}18`,
            },
          ]}
        >
          <Ionicons name={mode.icon} size={26} color={mode.accentColor} />
        </View>

        {mode.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{mode.badge}</Text>
          </View>
        ) : null}

        <View style={styles.textContainer}>
          <Text numberOfLines={1} style={styles.title}>
            {mode.title}
          </Text>

          <Text numberOfLines={2} style={styles.subtitle}>
            {mode.subtitle}
          </Text>
        </View>

        <View
          style={[
            styles.arrowContainer,
            {
              backgroundColor: mode.accentColor,
            },
          ]}
        >
          <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minHeight: 170,
    ...SHADOWS.card,
  },

  card: {
    flex: 1,
    minHeight: 170,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
  },

  pressed: {
    opacity: 0.86,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  disabled: {
    opacity: 0.65,
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  badge: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.round,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
  },

  textContainer: {
    flex: 1,
    marginTop: SPACING.lg,
  },

  title: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  subtitle: {
    marginTop: SPACING.xs,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },

  arrowContainer: {
    position: "absolute",
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 32,
    height: 32,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },
});
