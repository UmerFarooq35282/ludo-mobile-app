import Ionicons from "@expo/vector-icons/Ionicons";

import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import type { GameRoom } from "@/types/game";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

interface GameResultModalProps {
  game: GameRoom;
  currentUserId: string;
  visible: boolean;
  onReturn: () => void;
}

export function GameResultModal({
  game,
  currentUserId,
  visible,
  onReturn,
}: GameResultModalProps) {
  const winner = game.winner;

  const currentUserWon = winner?.id === currentUserId;

  const title = winner
    ? currentUserWon
      ? "You Won!"
      : `${winner.username} Won`
    : "Match Completed";

  const message = winner
    ? currentUserWon
      ? "Excellent game! You brought all four tokens home."
      : `${winner.username} completed all four tokens first.`
    : "This game has ended without a winner.";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onReturn}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View
            style={[
              styles.iconContainer,

              currentUserWon ? styles.winnerIcon : styles.completedIcon,
            ]}
          >
            <Ionicons
              name={currentUserWon ? "trophy" : "flag"}
              size={42}
              color={COLORS.white}
            />
          </View>

          <Text style={styles.eyebrow}>GAME RESULT</Text>

          <Text style={styles.title}>{title}</Text>

          <Text style={styles.message}>{message}</Text>

          <View style={styles.resultSummary}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{game.players.length}</Text>

              <Text style={styles.summaryLabel}>Players</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {game.mode === "TWO_PLAYER" ? "2P" : "4P"}
              </Text>

              <Text style={styles.summaryLabel}>Mode</Text>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{game.roomCode}</Text>

              <Text style={styles.summaryLabel}>Room</Text>
            </View>
          </View>

          <Pressable
            onPress={onReturn}
            style={({ pressed }) => [
              styles.returnButton,

              pressed && styles.pressedButton,
            ]}
          >
            <Ionicons
              name="game-controller-outline"
              size={20}
              color={COLORS.white}
            />

            <Text style={styles.returnButtonText}>Return to Games</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    backgroundColor: "rgba(15,23,42,0.72)",
    alignItems: "center",
    justifyContent: "center",
  },

  modalCard: {
    width: "100%",
    maxWidth: 420,
    padding: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    ...SHADOWS.small,
  },

  iconContainer: {
    width: 84,
    height: 84,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  winnerIcon: {
    backgroundColor: "#D99A00",
  },

  completedIcon: {
    backgroundColor: COLORS.primary,
  },

  eyebrow: {
    marginTop: SPACING.lg,
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: 1.4,
  },

  title: {
    marginTop: SPACING.sm,
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    color: COLORS.textPrimary,
  },

  message: {
    marginTop: SPACING.sm,
    maxWidth: 310,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  resultSummary: {
    width: "100%",
    marginTop: SPACING.xl,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  summaryItem: {
    flex: 1,
    alignItems: "center",
  },

  summaryValue: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  summaryLabel: {
    marginTop: 3,
    fontSize: 9,
    color: COLORS.textMuted,
  },

  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.border,
  },

  returnButton: {
    width: "100%",
    minHeight: 52,
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  returnButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.white,
  },

  pressedButton: {
    opacity: 0.76,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },
});
