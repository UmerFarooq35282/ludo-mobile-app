import Ionicons from "@expo/vector-icons/Ionicons";

import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { GameInvite } from "@/types/game-invite";

export type GameInviteAction = "accept" | "decline" | null;

interface GameInviteNotificationModalProps {
  visible: boolean;
  invite: GameInvite | null;
  action: GameInviteAction;
  onAccept: () => void;
  onDecline: () => void;
  onLater: () => void;
}

function getModeLabel(invite: GameInvite): string {
  return invite.game.mode === "TWO_PLAYER"
    ? "2 Player Match"
    : "4 Player Match";
}

function getPlayerInitial(username: string): string {
  return username.trim().charAt(0).toUpperCase() || "P";
}

export function GameInviteNotificationModal({
  visible,
  invite,
  action,
  onAccept,
  onDecline,
  onLater,
}: GameInviteNotificationModalProps) {
  if (!invite) {
    return null;
  }

  const senderName = invite.sender.username || "A player";

  const isBusy = action !== null;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={() => undefined}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="game-controller" size={32} color={COLORS.primary} />
          </View>

          <Text style={styles.eyebrow}>GAME INVITATION</Text>

          <Text style={styles.title}>Ready to play?</Text>

          <Text style={styles.description}>
            {senderName} invited you to join a Ludo match.
          </Text>

          <View style={styles.senderCard}>
            {invite.sender.avatarUrl ? (
              <Image
                source={{
                  uri: invite.sender.avatarUrl,
                }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackText}>
                  {getPlayerInitial(senderName)}
                </Text>
              </View>
            )}

            <View style={styles.senderInformation}>
              <Text style={styles.senderName}>{senderName}</Text>

              <Text style={styles.senderStatus}>
                {invite.sender.status === "ONLINE"
                  ? "Online now"
                  : "Game invitation"}
              </Text>
            </View>

            <View style={styles.inviteBadge}>
              <Text style={styles.inviteBadgeText}>INVITE</Text>
            </View>
          </View>

          <View style={styles.gameInformation}>
            <View style={styles.gameInformationItem}>
              <Ionicons
                name="people-outline"
                size={19}
                color={COLORS.primary}
              />

              <View style={styles.gameInformationText}>
                <Text style={styles.informationLabel}>GAME MODE</Text>

                <Text style={styles.informationValue}>
                  {getModeLabel(invite)}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.gameInformationItem}>
              <Ionicons name="key-outline" size={19} color={COLORS.primary} />

              <View style={styles.gameInformationText}>
                <Text style={styles.informationLabel}>ROOM CODE</Text>

                <Text style={styles.informationValue}>{invite.roomCode}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.expiryText}>
            This invitation will expire automatically.
          </Text>

          <Pressable
            disabled={isBusy}
            onPress={onAccept}
            style={({ pressed }) => [
              styles.acceptButton,
              pressed && !isBusy && styles.pressedButton,
              isBusy && styles.disabledButton,
            ]}
          >
            {action === "accept" ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={21} color="#FFFFFF" />

                <Text style={styles.acceptButtonText}>Accept Invitation</Text>
              </>
            )}
          </Pressable>

          <Pressable
            disabled={isBusy}
            onPress={onDecline}
            style={({ pressed }) => [
              styles.declineButton,
              pressed && !isBusy && styles.pressedButton,
              isBusy && styles.disabledButton,
            ]}
          >
            {action === "decline" ? (
              <ActivityIndicator size="small" color="#C93C37" />
            ) : (
              <>
                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color="#C93C37"
                />

                <Text style={styles.declineButtonText}>Decline</Text>
              </>
            )}
          </Pressable>

          <Pressable
            disabled={isBusy}
            onPress={onLater}
            style={({ pressed }) => [
              styles.laterButton,

              pressed && !isBusy && styles.pressedButton,

              isBusy && styles.disabledButton,
            ]}
          >
            <Ionicons
              name="time-outline"
              size={19}
              color={COLORS.textSecondary}
            />

            <Text style={styles.laterButtonText}>Not Now — View in Games</Text>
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
    width: 72,
    height: 72,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
  },

  description: {
    marginTop: SPACING.sm,
    maxWidth: 300,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
    textAlign: "center",
  },

  senderCard: {
    width: "100%",
    minHeight: 72,
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.round,
  },

  avatarFallback: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarFallbackText: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.primary,
  },

  senderInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  senderName: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  senderStatus: {
    marginTop: 3,
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  inviteBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
  },

  inviteBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.primary,
  },

  gameInformation: {
    width: "100%",
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
  },

  gameInformationItem: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
  },

  gameInformationText: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  informationLabel: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.textMuted,
    letterSpacing: 0.7,
  },

  informationValue: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  divider: {
    height: 1,
    marginVertical: SPACING.sm,
    backgroundColor: COLORS.border,
  },

  expiryText: {
    marginTop: SPACING.md,
    fontSize: 9,
    lineHeight: 14,
    color: COLORS.textMuted,
    textAlign: "center",
  },

  acceptButton: {
    width: "100%",
    minHeight: 50,
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  acceptButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 12,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  declineButton: {
    width: "100%",
    minHeight: 48,
    marginTop: SPACING.md,
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#F5C4C1",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  declineButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 12,
    fontWeight: "900",
    color: "#C93C37",
  },

  laterButton: {
    width: "100%",
    minHeight: 46,
    marginTop: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  laterButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.textSecondary,
  },

  pressedButton: {
    opacity: 0.78,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  disabledButton: {
    opacity: 0.58,
  },
});
