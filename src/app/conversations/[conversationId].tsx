import Ionicons from "@expo/vector-icons/Ionicons";

import * as Crypto from "expo-crypto";

import { useLocalSearchParams, useRouter } from "expo-router";

import { useCallback, useEffect, useRef, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { MessageBubble } from "@/components/chat/MessageBubble";

import { MessageComposer } from "@/components/chat/MessageComposer";

import { TypingIndicator } from "@/components/chat/TypingIndicator";

import { useAuth } from "@/features/auth/AuthContext";

import { normalizeMessage } from "@/features/chat/chat.contract";

import {
    emitTypingStart,
    emitTypingStop,
    joinConversation,
    leaveConversation,
    markSocketMessageRead,
    sendSocketMessage,
} from "@/features/chat/chat.socket";

import {
    getConversationTitle,
    getOtherConversationMember,
} from "@/features/chat/chat.utils";

import { getApiErrorMessage } from "@/services/api/api-error";

import { getConversation } from "@/services/api/conversation.service";

import {
    deleteMessageRequest,
    getMessages,
} from "@/services/api/message.service";

import { getSocket } from "@/services/socket/socket-client";

import type { ChatMessage, Conversation } from "@/types/chat";

import { COLORS, LAYOUT, RADIUS, SPACING } from "@/theme";

interface MessageReadPayload {
  messageId?: string;
  userId?: string;
  conversationId?: string;
}

interface TypingPayload {
  conversationId?: string;
  userId?: string;
}

export default function ConversationRoomScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    conversationId?: string | string[];
  }>();

  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(
    null,
  );

  const { user } = useAuth();

  const conversationId = Array.isArray(params.conversationId)
    ? params.conversationId[0]
    : params.conversationId;

  const listRef = useRef<FlatList<ChatMessage>>(null);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isTypingRef = useRef(false);

  const markedReadIdsRef = useRef<Set<string>>(new Set());

  const [conversation, setConversation] = useState<Conversation | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [messageText, setMessageText] = useState("");

  const [typingUserIds, setTypingUserIds] = useState<Set<string>>(new Set());

  const [isLoading, setIsLoading] = useState(true);

  const [isSending, setIsSending] = useState(false);

  const appendMessage = useCallback((message: ChatMessage): void => {
    setMessages((current) => {
      const alreadyExists = current.some(
        (item) =>
          item.id === message.id ||
          (Boolean(message.clientMessageId) &&
            item.clientMessageId === message.clientMessageId),
      );

      if (alreadyExists) {
        return current.map((item) => (item.id === message.id ? message : item));
      }

      return [...current, message];
    });
  }, []);

  const loadChat = useCallback(async (): Promise<void> => {
    if (!conversationId) {
      return;
    }

    try {
      setIsLoading(true);

      const [conversationResult, messageResult] = await Promise.all([
        getConversation(conversationId),
        getMessages(conversationId),
      ]);

      setConversation(conversationResult);
      setMessages(messageResult.messages);
    } catch (error) {
      Alert.alert("Unable to open conversation", getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void loadChat();
  }, [loadChat]);

  useEffect(() => {
    if (!conversationId || !user) {
      return;
    }

    const socket = getSocket();

    if (!socket) {
      return;
    }

    function handleNewMessage(payload: unknown): void {
      try {
        const message = normalizeMessage(payload);

        if (message.conversationId !== conversationId) {
          return;
        }

        appendMessage(message);
      } catch {
        // Ignore malformed socket payload.
      }
    }

    function handleMessageRead(payload: MessageReadPayload): void {
      if (!payload.messageId || !payload.userId) {
        return;
      }

      setMessages((current) =>
        current.map((message) => {
          if (message.id !== payload.messageId) {
            return message;
          }

          const alreadyRecorded = message.readBy.some(
            (receipt) => receipt.user === payload.userId,
          );

          if (alreadyRecorded) {
            return message;
          }

          return {
            ...message,
            readBy: [
              ...message.readBy,
              {
                user: payload.userId!,
                readAt: new Date().toISOString(),
              },
            ],
          };
        }),
      );
    }

    function handleTypingStart(payload: TypingPayload): void {
      if (
        payload.conversationId !== conversationId ||
        !payload.userId ||
        payload.userId === user?.id
      ) {
        return;
      }

      setTypingUserIds((current) => {
        const next = new Set(current);

        next.add(payload.userId!);

        return next;
      });
    }

    function handleTypingStop(payload: TypingPayload): void {
      if (!payload.userId) {
        return;
      }

      setTypingUserIds((current) => {
        const next = new Set(current);

        next.delete(payload.userId!);

        return next;
      });
    }

    socket.on("message:new", handleNewMessage);
    socket.on("message:read", handleMessageRead);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    void joinConversation(conversationId).catch((error) => {
      Alert.alert("Realtime connection", getApiErrorMessage(error));
    });

    return () => {
      socket.off("message:new", handleNewMessage);

      socket.off("message:read", handleMessageRead);

      socket.off("typing:start", handleTypingStart);

      socket.off("typing:stop", handleTypingStop);

      leaveConversation(conversationId);
    };
  }, [appendMessage, conversationId, user]);

  useEffect(() => {
    if (!conversationId || !user) {
      return;
    }

    const unreadMessages = messages.filter(
      (message) =>
        message.sender.id !== user.id &&
        !message.readBy.some((receipt) => receipt.user === user.id) &&
        !markedReadIdsRef.current.has(message.id),
    );

    for (const message of unreadMessages) {
      markedReadIdsRef.current.add(message.id);

      void markSocketMessageRead(message.id, conversationId).catch(() => {
        markedReadIdsRef.current.delete(message.id);
      });
    }
  }, [conversationId, messages, user]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  function stopTyping(): void {
    if (!conversationId) {
      return;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current) {
      emitTypingStop(conversationId);
      isTypingRef.current = false;
    }
  }

  function handleMessageTextChange(value: string): void {
    setMessageText(value);

    if (!conversationId) {
      return;
    }

    if (value.trim()) {
      if (!isTypingRef.current) {
        emitTypingStart(conversationId);
        isTypingRef.current = true;
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(stopTyping, 1000);
    } else {
      stopTyping();
    }
  }

  async function handleSend(): Promise<void> {
    const content = messageText.trim();

    if (!content || !conversationId || isSending) {
      return;
    }

    try {
      setIsSending(true);
      setMessageText("");
      stopTyping();

      const message = await sendSocketMessage(conversationId, {
        type: "TEXT",
        content,
        clientMessageId: Crypto.randomUUID(),
      });

      appendMessage(message);

      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({
          animated: true,
        });
      });
    } catch (error) {
      setMessageText(content);

      Alert.alert("Unable to send message", getApiErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  }

  async function performDeleteMessage(message: ChatMessage): Promise<void> {
    try {
      setDeletingMessageId(message.id);

      await deleteMessageRequest(message.id);

      setMessages((current) =>
        current.map((item) =>
          item.id === message.id
            ? {
                ...item,
                content: "",
                mediaUrl: null,
                deletedAt: new Date().toISOString(),
                status: "DELETED",
              }
            : item,
        ),
      );
    } catch (error) {
      Alert.alert("Unable to delete message", getApiErrorMessage(error));
    } finally {
      setDeletingMessageId(null);
    }
  }

  function handleDeleteMessage(message: ChatMessage): void {
    if (
      message.sender.id !== user?.id ||
      message.status === "DELETED" ||
      message.deletedAt
    ) {
      return;
    }

    Alert.alert(
      "Delete message",
      "This message will be removed from the conversation.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void performDeleteMessage(message);
          },
        },
      ],
    );
  }

  if (!user || !conversationId) {
    return null;
  }

  const otherMember = conversation
    ? getOtherConversationMember(conversation, user.id)
    : null;

  const title = conversation
    ? getConversationTitle(conversation, user.id)
    : "Conversation";

  const typingUserId = Array.from(typingUserIds)[0];

  const typingUser = conversation?.members.find(
    (member) => member.id === typingUserId,
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
          </Pressable>

          <View style={styles.headerAvatar}>
            <Text style={styles.headerInitial}>
              {title.charAt(0).toUpperCase()}
            </Text>

            {otherMember?.status === "ONLINE" ? (
              <View style={styles.onlineIndicator} />
            ) : null}
          </View>

          <View style={styles.headerText}>
            <Text numberOfLines={1} style={styles.headerTitle}>
              {title}
            </Text>

            <Text style={styles.headerStatus}>
              {conversation?.type === "GROUP"
                ? `${conversation.members.length} members`
                : otherMember?.status === "ONLINE"
                  ? "Online"
                  : "Offline"}
            </Text>
          </View>
        </View>

        <View style={styles.chatContainer}>
          {isLoading ? (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : (
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <MessageBubble
                  message={item}
                  currentUserId={user.id}
                  isDeleting={deletingMessageId === item.id}
                  onLongPress={handleDeleteMessage}
                />
              )}
              contentContainerStyle={[
                styles.messageList,
                {
                  maxWidth: LAYOUT.maxContentWidth,
                },
              ]}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <View style={styles.emptyIcon}>
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={34}
                      color={COLORS.primary}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>Start the conversation</Text>

                  <Text style={styles.emptyMessage}>
                    Send a message and begin chatting in realtime.
                  </Text>
                </View>
              }
              onContentSizeChange={() => {
                listRef.current?.scrollToEnd({
                  animated: false,
                });
              }}
            />
          )}

          {typingUser ? (
            <TypingIndicator username={typingUser.username} />
          ) : null}
        </View>

        <MessageComposer
          value={messageText}
          isSending={isSending}
          onChangeText={handleMessageTextChange}
          onSend={() => {
            void handleSend();
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardView: {
    flex: 1,
  },

  header: {
    minHeight: 72,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 42,
    height: 42,
    marginRight: SPACING.sm,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  headerAvatar: {
    position: "relative",
    width: 44,
    height: 44,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },

  headerInitial: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.primary,
  },

  onlineIndicator: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: COLORS.surface,
    borderRadius: 6,
  },

  headerText: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  headerStatus: {
    marginTop: 2,
    fontSize: 11,
    color: COLORS.textMuted,
  },

  chatContainer: {
    flex: 1,
  },

  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  messageList: {
    width: "100%",
    flexGrow: 1,
    alignSelf: "center",
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.md,
  },

  emptyState: {
    flex: 1,
    minHeight: 400,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyIcon: {
    width: 76,
    height: 76,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    marginTop: SPACING.lg,
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  emptyMessage: {
    marginTop: SPACING.sm,
    maxWidth: 280,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    color: COLORS.textSecondary,
  },
});
