import Ionicons from "@expo/vector-icons/Ionicons";

import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import type { FriendUser } from "@/types/friend";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import { UserAvatar } from "./UserAvatar";

interface UserSearchCardProps {
  user: FriendUser;
  isSending: boolean;
  requestSent: boolean;
  onSendRequest: (user: FriendUser) => void;
}

export function UserSearchCard({
  user,
  isSending,
  requestSent,
  onSendRequest,
}: UserSearchCardProps) {
  return (
    <View style={styles.card}>
      <UserAvatar username={user.username} status={user.status} />

      <View style={styles.information}>
        <Text numberOfLines={1} style={styles.username}>
          {user.username}
        </Text>

        <Text numberOfLines={1} style={styles.email}>
          {user.email ?? "Ludo player"}
        </Text>

        <Text style={styles.status}>{user.status.toLowerCase()}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={isSending || requestSent}
        onPress={() => onSendRequest(user)}
        style={({ pressed }) => [
          styles.button,
          requestSent && styles.sentButton,
          pressed && !requestSent && styles.pressed,
        ]}
      >
        {isSending ? (
          <ActivityIndicator size="small" color={COLORS.white} />
        ) : (
          <>
            <Ionicons
              name={requestSent ? "checkmark" : "person-add-outline"}
              size={16}
              color={requestSent ? COLORS.primary : COLORS.white}
            />

            <Text
              style={[styles.buttonText, requestSent && styles.sentButtonText]}
            >
              {requestSent ? "Sent" : "Add"}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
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

  email: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  status: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.success,
    textTransform: "capitalize",
  },

  button: {
    minWidth: 74,
    minHeight: 40,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  sentButton: {
    backgroundColor: COLORS.primaryLight,
  },

  buttonText: {
    marginLeft: SPACING.xs,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.white,
  },

  sentButtonText: {
    color: COLORS.primary,
  },

  pressed: {
    opacity: 0.75,
  },
});
