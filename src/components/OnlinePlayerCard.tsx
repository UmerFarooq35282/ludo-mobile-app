import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { Player } from "@/types/player";

interface OnlinePlayerCardProps {
  player: Player;
  width: number;
  isInvited: boolean;
  onInvite: (playerId: string) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function OnlinePlayerCard({
  player,
  width,
  isInvited,
  onInvite,
}: OnlinePlayerCardProps) {
  return (
    <View
      style={[
        styles.card,
        {
          width,
        },
      ]}
    >
      <View style={styles.avatarWrapper}>
        <LinearGradient colors={player.avatarGradient} style={styles.avatar}>
          <Text style={styles.initials}>{getInitials(player.name)}</Text>
        </LinearGradient>

        <View
          style={[
            styles.statusIndicator,
            player.isOnline ? styles.onlineIndicator : styles.offlineIndicator,
          ]}
        />
      </View>

      <Text numberOfLines={1} style={styles.name}>
        {player.name}
      </Text>

      <View style={styles.levelRow}>
        <Ionicons
          name="shield-checkmark-outline"
          size={14}
          color={COLORS.primary}
        />

        <Text style={styles.levelText}>Level {player.level}</Text>
      </View>

      <Text style={styles.coinText}>{player.coins.toLocaleString()} coins</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isInvited
            ? `Cancel invitation for ${player.name}`
            : `Invite ${player.name}`
        }
        disabled={!player.isOnline}
        onPress={() => onInvite(player.id)}
        style={({ pressed }) => [
          styles.button,
          isInvited && styles.invitedButton,
          !player.isOnline && styles.disabledButton,
          pressed && player.isOnline && styles.pressedButton,
        ]}
      >
        <Ionicons
          name={isInvited ? "checkmark-circle-outline" : "paper-plane-outline"}
          size={15}
          color={isInvited ? COLORS.primary : COLORS.white}
        />

        <Text
          style={[styles.buttonText, isInvited && styles.invitedButtonText]}
        >
          {!player.isOnline ? "Offline" : isInvited ? "Invited" : "Invite"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    ...SHADOWS.card,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  initials: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.white,
  },

  statusIndicator: {
    position: "absolute",
    right: 1,
    bottom: 2,
    width: 16,
    height: 16,
    borderRadius: RADIUS.round,
    borderWidth: 3,
    borderColor: COLORS.surface,
  },

  onlineIndicator: {
    backgroundColor: COLORS.success,
  },

  offlineIndicator: {
    backgroundColor: COLORS.textMuted,
  },

  name: {
    width: "100%",
    marginTop: SPACING.md,
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
    color: COLORS.textPrimary,
  },

  levelRow: {
    marginTop: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
  },

  levelText: {
    marginLeft: SPACING.xs,
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  coinText: {
    marginTop: SPACING.xs,
    fontSize: 11,
    color: COLORS.warning,
  },

  button: {
    width: "100%",
    minHeight: 40,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  invitedButton: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: "#D9D3FF",
  },

  disabledButton: {
    backgroundColor: COLORS.textMuted,
  },

  pressedButton: {
    opacity: 0.78,
  },

  buttonText: {
    marginLeft: SPACING.xs,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.white,
  },

  invitedButtonText: {
    color: COLORS.primary,
  },
});
