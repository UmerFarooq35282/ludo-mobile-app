import Ionicons from "@expo/vector-icons/Ionicons";

import { Pressable, StyleSheet, Text, View } from "react-native";

import type { FriendUser } from "@/types/friend";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import { UserAvatar } from "./UserAvatar";

interface FriendCardProps {
  friend: FriendUser;
  onRemove: (friend: FriendUser) => void;
}

export function FriendCard({ friend, onRemove }: FriendCardProps) {
  return (
    <View style={styles.card}>
      <UserAvatar username={friend.username} status={friend.status} />

      <View style={styles.information}>
        <Text style={styles.username}>{friend.username}</Text>

        <Text style={styles.status}>{friend.status.toLowerCase()}</Text>

        {friend.bio ? (
          <Text numberOfLines={1} style={styles.bio}>
            {friend.bio}
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${friend.username}`}
        onPress={() => onRemove(friend)}
        style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
      >
        <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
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

  status: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.success,
    textTransform: "capitalize",
  },

  bio: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  moreButton: {
    width: 42,
    height: 42,
    backgroundColor: "#FFF1F1",
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.65,
  },
});
