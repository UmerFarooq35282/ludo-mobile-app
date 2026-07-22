import Ionicons from "@expo/vector-icons/Ionicons";

import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { type Href, useRouter } from "expo-router";

import {
    acceptGameInviteSocket,
    declineGameInviteSocket,
} from "@/features/game-invite/gameInvite.socket";

import { useGameInvites } from "@/features/game-invite/GameInviteContext";

import {
    acceptGameInviteRequest,
    declineGameInviteRequest,
} from "@/services/api/gameInvite.service";

import { getSocket } from "@/services/socket/socket-client";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { GameInvite } from "@/types/game-invite";

type InviteAction = "accept" | "decline";

interface ActiveAction {
  inviteId: string;
  action: InviteAction;
}

function getInitial(username: string): string {
  return username.trim().charAt(0).toUpperCase() || "P";
}

function getGameModeLabel(invite: GameInvite): string {
  return invite.game.mode === "FOUR_PLAYER"
    ? "4 Player Match"
    : "2 Player Match";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "The invitation operation failed.";
}

function getExpiryLabel(expiresAt: string): string {
  const remainingMilliseconds = new Date(expiresAt).getTime() - Date.now();

  const remainingMinutes = Math.max(
    Math.ceil(remainingMilliseconds / 60_000),
    0,
  );

  if (remainingMinutes <= 0) {
    return "Expiring now";
  }

  if (remainingMinutes === 1) {
    return "Expires in 1 minute";
  }

  return `Expires in ${remainingMinutes} minutes`;
}

export function GameInvitationsSection() {
  const router = useRouter();

  const { pendingInvites, pendingCount, isLoading, refreshInvites } =
    useGameInvites();

  const [activeAction, setActiveAction] = useState<ActiveAction | null>(null);

  const handleAccept = useCallback(
    async (invite: GameInvite): Promise<void> => {
      if (activeAction) {
        return;
      }

      try {
        setActiveAction({
          inviteId: invite.id,
          action: "accept",
        });

        const socket = getSocket();

        const result = socket?.connected
          ? await acceptGameInviteSocket(invite.id)
          : await acceptGameInviteRequest(invite.id);

        await refreshInvites();

        router.push(
          `/games/${encodeURIComponent(result.game.roomCode)}` as Href,
        );
      } catch (error) {
        Alert.alert("Unable to accept invitation", getErrorMessage(error));

        await refreshInvites();
      } finally {
        setActiveAction(null);
      }
    },
    [activeAction, refreshInvites, router],
  );

  const handleDecline = useCallback(
    async (invite: GameInvite): Promise<void> => {
      if (activeAction) {
        return;
      }

      try {
        setActiveAction({
          inviteId: invite.id,
          action: "decline",
        });

        const socket = getSocket();

        if (socket?.connected) {
          await declineGameInviteSocket(invite.id);
        } else {
          await declineGameInviteRequest(invite.id);
        }

        await refreshInvites();
      } catch (error) {
        Alert.alert("Unable to decline invitation", getErrorMessage(error));

        await refreshInvites();
      } finally {
        setActiveAction(null);
      }
    },
    [activeAction, refreshInvites],
  );

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.sectionTitle}>Game Invitations</Text>

            {pendingCount > 0 ? (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{pendingCount}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.sectionSubtitle}>
            Invitations waiting for your response
          </Text>
        </View>

        <Pressable
          disabled={isLoading}
          onPress={() => {
            void refreshInvites();
          }}
          style={({ pressed }) => [
            styles.refreshButton,

            pressed && styles.pressedButton,

            isLoading && styles.disabledButton,
          ]}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="refresh-outline" size={20} color={COLORS.primary} />
          )}
        </Pressable>
      </View>

      {pendingInvites.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="mail-open-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.emptyContent}>
            <Text style={styles.emptyTitle}>No pending invitations</Text>

            <Text style={styles.emptyDescription}>
              Invitations from friends will appear here.
            </Text>
          </View>
        </View>
      ) : (
        pendingInvites.map((invite) => {
          const isAccepting =
            activeAction?.inviteId === invite.id &&
            activeAction.action === "accept";

          const isDeclining =
            activeAction?.inviteId === invite.id &&
            activeAction.action === "decline";

          const isBusy = Boolean(activeAction);

          return (
            <View key={invite.id} style={styles.inviteCard}>
              <View style={styles.inviteTopSection}>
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
                      {getInitial(invite.sender.username)}
                    </Text>
                  </View>
                )}

                <View style={styles.inviteInformation}>
                  <Text style={styles.senderName} numberOfLines={1}>
                    {invite.sender.username}
                  </Text>

                  <Text style={styles.inviteMessage}>
                    Invited you to play Ludo
                  </Text>
                </View>

                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>PENDING</Text>
                </View>
              </View>

              <View style={styles.gameDetails}>
                <View style={styles.detailItem}>
                  <Ionicons
                    name="people-outline"
                    size={17}
                    color={COLORS.primary}
                  />

                  <Text style={styles.detailText}>
                    {getGameModeLabel(invite)}
                  </Text>
                </View>

                <View style={styles.detailDivider} />

                <View style={styles.detailItem}>
                  <Ionicons
                    name="key-outline"
                    size={17}
                    color={COLORS.primary}
                  />

                  <Text style={styles.detailText}>{invite.roomCode}</Text>
                </View>
              </View>

              <Text style={styles.expiryText}>
                {getExpiryLabel(invite.expiresAt)}
              </Text>

              <View style={styles.actions}>
                <Pressable
                  disabled={isBusy}
                  onPress={() => {
                    void handleDecline(invite);
                  }}
                  style={({ pressed }) => [
                    styles.declineButton,

                    pressed && !isBusy && styles.pressedButton,

                    isBusy && styles.disabledButton,
                  ]}
                >
                  {isDeclining ? (
                    <ActivityIndicator size="small" color="#C93C37" />
                  ) : (
                    <>
                      <Ionicons name="close" size={18} color="#C93C37" />

                      <Text style={styles.declineButtonText}>Decline</Text>
                    </>
                  )}
                </Pressable>

                <Pressable
                  disabled={isBusy}
                  onPress={() => {
                    void handleAccept(invite);
                  }}
                  style={({ pressed }) => [
                    styles.acceptButton,

                    pressed && !isBusy && styles.pressedButton,

                    isBusy && styles.disabledButton,
                  ]}
                >
                  {isAccepting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="checkmark" size={19} color="#FFFFFF" />

                      <Text style={styles.acceptButtonText}>Accept</Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.xl,
  },

  sectionHeader: {
    marginBottom: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  countBadge: {
    minWidth: 22,
    height: 22,
    marginLeft: SPACING.sm,
    paddingHorizontal: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  countBadgeText: {
    fontSize: 10,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  refreshButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyCard: {
    minHeight: 76,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  emptyIcon: {
    width: 46,
    height: 46,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  emptyTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  emptyDescription: {
    marginTop: 4,
    fontSize: 9,
    color: COLORS.textSecondary,
  },

  inviteCard: {
    marginBottom: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    ...SHADOWS.small,
  },

  inviteTopSection: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.round,
  },

  avatarFallback: {
    width: 46,
    height: 46,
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

  inviteInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  senderName: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  inviteMessage: {
    marginTop: 3,
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  pendingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: "#FFF7E6",
    borderRadius: RADIUS.round,
  },

  pendingBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: "#A86600",
  },

  gameDetails: {
    minHeight: 48,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
  },

  detailItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  detailText: {
    marginLeft: SPACING.sm,
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  detailDivider: {
    width: 1,
    height: 24,
    marginHorizontal: SPACING.sm,
    backgroundColor: COLORS.border,
  },

  expiryText: {
    marginTop: SPACING.sm,
    fontSize: 9,
    color: COLORS.textMuted,
  },

  actions: {
    marginTop: SPACING.md,
    flexDirection: "row",
  },

  declineButton: {
    flex: 1,
    minHeight: 44,
    marginRight: SPACING.sm,
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#F5C4C1",
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  declineButtonText: {
    marginLeft: 5,
    fontSize: 11,
    fontWeight: "900",
    color: "#C93C37",
  },

  acceptButton: {
    flex: 1.3,
    minHeight: 44,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  acceptButtonText: {
    marginLeft: 5,
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  pressedButton: {
    opacity: 0.76,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  disabledButton: {
    opacity: 0.55,
  },
});
