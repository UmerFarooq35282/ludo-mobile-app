import Ionicons from "@expo/vector-icons/Ionicons";

import { StyleSheet, Text, View } from "react-native";

import type { ChatMessage } from "@/types/chat";

import { COLORS, RADIUS, SPACING } from "@/theme";

interface MessageBubbleProps {
  message: ChatMessage;
  currentUserId: string;
}

function formatMessageTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({ message, currentUserId }: MessageBubbleProps) {
  const isOwnMessage = message.sender.id === currentUserId;

  const isDeleted = Boolean(message.deletedAt) || message.status === "DELETED";

  const recipientRead = message.readBy.some(
    (receipt) => receipt.user !== currentUserId,
  );

  return (
    <View
      style={[
        styles.row,
        isOwnMessage ? styles.ownMessageRow : styles.receivedMessageRow,
      ]}
    >
      {!isOwnMessage ? (
        <View style={styles.senderAvatar}>
          <Text style={styles.senderInitial}>
            {message.sender.username.charAt(0).toUpperCase()}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.bubble,
          isOwnMessage ? styles.ownBubble : styles.receivedBubble,
        ]}
      >
        {!isOwnMessage ? (
          <Text style={styles.senderName}>{message.sender.username}</Text>
        ) : null}

        <Text
          style={[
            styles.messageText,
            isOwnMessage && styles.ownMessageText,
            isDeleted && styles.deletedText,
          ]}
        >
          {isDeleted ? "This message was deleted" : message.content}
        </Text>

        <View style={styles.metaRow}>
          <Text style={[styles.time, isOwnMessage && styles.ownTime]}>
            {formatMessageTime(message.createdAt)}
          </Text>

          {isOwnMessage ? (
            <Ionicons
              name={recipientRead ? "checkmark-done" : "checkmark"}
              size={15}
              color={recipientRead ? "#BFDBFE" : "rgba(255,255,255,0.75)"}
              style={styles.readIcon}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: "100%",
    marginVertical: 4,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  ownMessageRow: {
    justifyContent: "flex-end",
  },

  receivedMessageRow: {
    justifyContent: "flex-start",
  },

  senderAvatar: {
    width: 30,
    height: 30,
    marginRight: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  senderInitial: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.primary,
  },

  bubble: {
    maxWidth: "78%",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  ownBubble: {
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderBottomLeftRadius: RADIUS.lg,
    borderBottomRightRadius: 5,
  },

  receivedBubble: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: RADIUS.lg,
  },

  senderName: {
    marginBottom: 3,
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.primary,
  },

  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },

  ownMessageText: {
    color: COLORS.white,
  },

  deletedText: {
    fontStyle: "italic",
    opacity: 0.7,
  },

  metaRow: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },

  time: {
    fontSize: 9,
    color: COLORS.textMuted,
  },

  ownTime: {
    color: "rgba(255,255,255,0.72)",
  },

  readIcon: {
    marginLeft: 3,
  },
});
