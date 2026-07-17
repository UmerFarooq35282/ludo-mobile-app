import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { FriendRequest } from "@/types/friend";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import { UserAvatar } from "./UserAvatar";

interface FriendRequestCardProps {
  request: FriendRequest;
  direction: "incoming" | "outgoing";
  activeAction: string | null;

  onAccept: (request: FriendRequest) => void;

  onReject: (request: FriendRequest) => void;

  onCancel: (request: FriendRequest) => void;
}

export function FriendRequestCard({
  request,
  direction,
  activeAction,
  onAccept,
  onReject,
  onCancel,
}: FriendRequestCardProps) {
  const displayedUser =
    direction === "incoming" ? request.sender : request.receiver;

  const isAccepting = activeAction === `${request.id}:accept`;

  const isRejecting = activeAction === `${request.id}:reject`;

  const isCancelling = activeAction === `${request.id}:cancel`;

  const isProcessing = isAccepting || isRejecting || isCancelling;

  return (
    <View style={styles.card}>
      <View style={styles.userRow}>
        <UserAvatar
          username={displayedUser.username}
          status={displayedUser.status}
        />

        <View style={styles.information}>
          <Text style={styles.username}>{displayedUser.username}</Text>

          <Text style={styles.description}>
            {direction === "incoming"
              ? "Sent you a friend request"
              : "Request awaiting response"}
          </Text>
        </View>
      </View>

      {direction === "incoming" ? (
        <View style={styles.actions}>
          <Pressable
            disabled={isProcessing}
            onPress={() => onReject(request)}
            style={styles.secondaryButton}
          >
            {isRejecting ? (
              <ActivityIndicator size="small" color={COLORS.textSecondary} />
            ) : (
              <Text style={styles.secondaryButtonText}>Reject</Text>
            )}
          </Pressable>

          <Pressable
            disabled={isProcessing}
            onPress={() => onAccept(request)}
            style={styles.primaryButton}
          >
            {isAccepting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Text style={styles.primaryButtonText}>Accept</Text>
            )}
          </Pressable>
        </View>
      ) : (
        <Pressable
          disabled={isProcessing}
          onPress={() => onCancel(request)}
          style={styles.cancelButton}
        >
          {isCancelling ? (
            <ActivityIndicator size="small" color={COLORS.danger} />
          ) : (
            <Text style={styles.cancelText}>Cancel request</Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  information: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  username: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  description: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  actions: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    gap: SPACING.sm,
  },

  primaryButton: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  primaryButtonText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.white,
  },

  secondaryButton: {
    flex: 1,
    minHeight: 42,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textSecondary,
  },

  cancelButton: {
    minHeight: 42,
    marginTop: SPACING.lg,
    backgroundColor: "#FFF1F1",
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  cancelText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.danger,
  },
});
