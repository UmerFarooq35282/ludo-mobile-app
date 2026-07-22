import Ionicons from "@expo/vector-icons/Ionicons";

import { Pressable, StyleSheet, Text, View } from "react-native";

import { getGameModeLabel } from "@/features/game/game.utils";

import type { GameRoom } from "@/types/game";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

interface GameHistoryCardProps {
  game: GameRoom;
  onPress: (game: GameRoom) => void;
}

function getStatusLabel(status: GameRoom["status"]): string {
  switch (status) {
    case "WAITING":
      return "Waiting";
    case "IN_PROGRESS":
      return "In progress";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function GameHistoryCard({ game, onPress }: GameHistoryCardProps) {
  const isActive = ["WAITING", "STARTING", "IN_PROGRESS"].includes(game.status);

  return (
    <Pressable
      onPress={() => onPress(game)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Ionicons
          name="game-controller-outline"
          size={22}
          color={COLORS.primary}
        />
      </View>

      <View style={styles.information}>
        <View style={styles.titleRow}>
          <Text style={styles.roomCode}>{game.roomCode}</Text>

          <View
            style={[styles.statusBadge, isActive && styles.activeStatusBadge]}
          >
            <Text
              style={[styles.statusText, isActive && styles.activeStatusText]}
            >
              {getStatusLabel(game.status)}
            </Text>
          </View>
        </View>

        <Text style={styles.meta}>
          {getGameModeLabel(game.mode)}
          {"  •  "}
          {game.players.length} joined
          {"  •  "}
          {game.visibility.toLowerCase()}
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 76,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  pressed: {
    opacity: 0.72,
  },

  icon: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  information: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  roomCode: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.round,
  },

  activeStatusBadge: {
    backgroundColor: COLORS.primaryLight,
  },

  statusText: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.textMuted,
    textTransform: "uppercase",
  },

  activeStatusText: {
    color: COLORS.primary,
  },

  meta: {
    marginTop: 5,
    fontSize: 11,
    color: COLORS.textSecondary,
    textTransform: "capitalize",
  },
});
