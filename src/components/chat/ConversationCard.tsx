import Ionicons from "@expo/vector-icons/Ionicons";

import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import {
    formatConversationTime,
    getConversationAvatar,
    getConversationStatus,
    getConversationTitle,
    getLastMessagePreview,
} from "@/features/chat/chat.utils";

import type { Conversation } from "@/types/chat";

import { COLORS, RADIUS, SPACING } from "@/theme";

interface ConversationCardProps {
  conversation: Conversation;
  currentUserId: string;
  onPress: (conversation: Conversation) => void;
}

export function ConversationCard({
  conversation,
  currentUserId,
  onPress,
}: ConversationCardProps) {
  const title = getConversationTitle(conversation, currentUserId);

  const avatarUrl = getConversationAvatar(conversation, currentUserId);

  const status = getConversationStatus(conversation, currentUserId);

  const preview = getLastMessagePreview(conversation);

  const isOnline = conversation.type === "PRIVATE" && status === "ONLINE";

  return (
    <Pressable
      onPress={() => onPress(conversation)}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.avatarWrapper}>
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarText}>
              {title.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        {isOnline ? <View style={styles.onlineIndicator} /> : null}
      </View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>

          <Text style={styles.time}>
            {formatConversationTime(conversation.lastActivityAt)}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <Text numberOfLines={1} style={styles.preview}>
            {preview}
          </Text>

          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 82,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },

  avatarFallback: {
    width: 54,
    height: 54,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.primary,
  },

  onlineIndicator: {
    position: "absolute",
    right: 1,
    bottom: 1,
    width: 14,
    height: 14,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: COLORS.surface,
    borderRadius: 7,
  },

  content: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  time: {
    marginLeft: SPACING.sm,
    fontSize: 11,
    color: COLORS.textMuted,
  },

  bottomRow: {
    marginTop: SPACING.xs,
    flexDirection: "row",
    alignItems: "center",
  },

  preview: {
    flex: 1,
    marginRight: SPACING.sm,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
