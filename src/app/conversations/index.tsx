import Ionicons from "@expo/vector-icons/Ionicons";

import { useFocusEffect, useRouter } from "expo-router";

import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { ConversationCard } from "@/components/chat/ConversationCard";

import { useAuth } from "@/features/auth/AuthContext";

import { getConversations } from "@/services/api/conversation.service";

import { getApiErrorMessage } from "@/services/api/api-error";

import type { Conversation } from "@/types/chat";

import { Alert } from "react-native";

import { COLORS, LAYOUT, SPACING } from "@/theme";

export default function ConversationsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadConversations = useCallback(async (): Promise<void> => {
    try {
      const result = await getConversations();

      setConversations(result.conversations);
    } catch (error) {
      Alert.alert("Unable to load conversations", getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadConversations();
    }, [loadConversations]),
  );

  async function handleRefresh(): Promise<void> {
    try {
      setIsRefreshing(true);

      await loadConversations();
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleOpenConversation(conversation: Conversation): void {
    router.push({
      pathname: "/conversations/[conversationId]",
      params: {
        conversationId: conversation.id,
      },
    });
  }

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ConversationCard
            conversation={item}
            currentUserId={user.id}
            onPress={handleOpenConversation}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={[COLORS.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Realtime chat</Text>

            <Text style={styles.title}>Conversations</Text>

            <Text style={styles.subtitle}>
              Continue chatting with your friends and teammates.
            </Text>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={COLORS.primary} style={styles.loader} />
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={32}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.emptyTitle}>No conversations yet</Text>

              <Text style={styles.emptyMessage}>
                Open the Friends section and start chatting with a player.
              </Text>
            </View>
          )
        }
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: LAYOUT.maxContentWidth,
          },
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    width: "100%",
    flexGrow: 1,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },

  header: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },

  eyebrow: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.primary,
    textTransform: "uppercase",
  },

  title: {
    marginTop: 4,
    fontSize: 30,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  subtitle: {
    marginTop: SPACING.sm,
    maxWidth: 420,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },

  separator: {
    height: SPACING.md,
  },

  loader: {
    marginTop: SPACING.xxxl,
  },

  emptyState: {
    flex: 1,
    marginTop: SPACING.xxxl,
    alignItems: "center",
  },

  emptyIcon: {
    width: 72,
    height: 72,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 36,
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
    maxWidth: 300,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    color: COLORS.textSecondary,
  },
});
