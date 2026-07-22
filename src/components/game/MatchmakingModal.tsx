import Ionicons from "@expo/vector-icons/Ionicons";

import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { GameMode } from "@/types/game";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

interface MatchmakingModalProps {
  visible: boolean;
  mode: GameMode;
  onCancel: () => void;
}

export function MatchmakingModal({
  visible,
  mode,
  onCancel,
}: MatchmakingModalProps) {
  const modeLabel = mode === "TWO_PLAYER" ? "2 Player Match" : "4 Player Match";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.searchIcon}>
            <Ionicons name="search" size={32} color={COLORS.primary} />

            <View style={styles.loaderContainer}>
              <ActivityIndicator size="small" color={COLORS.primary} />
            </View>
          </View>

          <Text style={styles.eyebrow}>PUBLIC MATCHMAKING</Text>

          <Text style={styles.title}>Finding opponents</Text>

          <Text style={styles.description}>
            Looking for players ready to join a {modeLabel.toLowerCase()}.
          </Text>

          <View style={styles.modeCard}>
            <Ionicons
              name={mode === "TWO_PLAYER" ? "people-outline" : "grid-outline"}
              size={21}
              color={COLORS.primary}
            />

            <View style={styles.modeInformation}>
              <Text style={styles.modeTitle}>{modeLabel}</Text>

              <Text style={styles.modeDescription}>Public room</Text>
            </View>

            <View style={styles.searchingBadge}>
              <Text style={styles.searchingText}>SEARCHING</Text>
            </View>
          </View>

          <Text style={styles.helperText}>
            You will enter the waiting room automatically when a match is found.
          </Text>

          <Pressable
            onPress={onCancel}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.pressedButton,
            ]}
          >
            <Ionicons name="close-circle-outline" size={20} color="#C93C37" />

            <Text style={styles.cancelButtonText}>Cancel Search</Text>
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
    backgroundColor: "rgba(15,23,42,0.7)",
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

  searchIcon: {
    width: 82,
    height: 82,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  loaderContainer: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 30,
    height: 30,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  eyebrow: {
    marginTop: SPACING.lg,
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: 1.2,
  },

  title: {
    marginTop: SPACING.sm,
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center",
    color: COLORS.textPrimary,
  },

  description: {
    marginTop: SPACING.sm,
    maxWidth: 300,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  modeCard: {
    width: "100%",
    minHeight: 66,
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  modeInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  modeTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  modeDescription: {
    marginTop: 3,
    fontSize: 10,
    color: COLORS.textMuted,
  },

  searchingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
  },

  searchingText: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.primary,
  },

  helperText: {
    marginTop: SPACING.lg,
    maxWidth: 310,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    color: COLORS.textMuted,
  },

  cancelButton: {
    width: "100%",
    minHeight: 48,
    marginTop: SPACING.xl,
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#F5C4C1",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  cancelButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 12,
    fontWeight: "900",
    color: "#C93C37",
  },

  pressedButton: {
    opacity: 0.74,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },
});
