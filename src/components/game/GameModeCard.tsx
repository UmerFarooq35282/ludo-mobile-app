import Ionicons from "@expo/vector-icons/Ionicons";

import { Pressable, StyleSheet, Text, View } from "react-native";

import type { GameMode } from "@/types/game";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

interface GameModeCardProps {
  mode: GameMode;
  selected: boolean;
  onPress: (mode: GameMode) => void;
}

export function GameModeCard({ mode, selected, onPress }: GameModeCardProps) {
  const isTwoPlayer = mode === "TWO_PLAYER";

  return (
    <Pressable
      onPress={() => onPress(mode)}
      style={({ pressed }) => [
        styles.card,
        selected && styles.selectedCard,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[styles.iconContainer, selected && styles.selectedIconContainer]}
      >
        <Ionicons
          name={isTwoPlayer ? "people-outline" : "grid-outline"}
          size={26}
          color={selected ? COLORS.white : COLORS.primary}
        />
      </View>

      <Text style={[styles.title, selected && styles.selectedTitle]}>
        {isTwoPlayer ? "2 Players" : "4 Players"}
      </Text>

      <Text
        style={[styles.description, selected && styles.selectedDescription]}
      >
        {isTwoPlayer ? "Fast head-to-head match" : "Classic full-board battle"}
      </Text>

      {selected ? (
        <View style={styles.check}>
          <Ionicons name="checkmark" size={15} color={COLORS.primary} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 150,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  selectedCard: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedIconContainer: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },

  title: {
    marginTop: SPACING.md,
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  selectedTitle: {
    color: COLORS.white,
  },

  description: {
    marginTop: 5,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },

  selectedDescription: {
    color: "rgba(255,255,255,0.76)",
  },

  check: {
    position: "absolute",
    top: SPACING.md,
    right: SPACING.md,
    width: 24,
    height: 24,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },
});
