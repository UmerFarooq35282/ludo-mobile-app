import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect } from "expo-router";

import { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { FriendCard } from "@/components/friends/FriendCard";

import { FriendRequestCard } from "@/components/friends/FriendRequestCard";

import { UserSearchCard } from "@/components/friends/UserSearchCard";

import { isUserStatus } from "@/constants/presence-status";

import { useDebouncedValue } from "@/hooks/useDebouncedValue";

import { getSocket } from "@/services/socket/socket-client";

import {
  acceptFriendRequest,
  cancelFriendRequest,
  getFriendsRequest,
  getIncomingRequests,
  getOutgoingRequests,
  rejectFriendRequest,
  removeFriendRequest,
  searchUsersRequest,
  sendFriendRequest,
} from "@/services/api/friend.service";

import { getApiErrorMessage } from "@/services/api/api-error";

import type { FriendRequest, FriendUser } from "@/types/friend";

import type { PresenceUpdatedPayload } from "@/types/presence";

import { COLORS, LAYOUT, RADIUS, SPACING } from "@/theme";

import { useRouter } from "expo-router";

import { createPrivateConversation } from "@/services/api/conversation.service";

type MainTab = "search" | "requests" | "friends";

type RequestTab = "incoming" | "outgoing";

const MINIMUM_SEARCH_LENGTH = 2;

export default function PlayersScreen() {
  const router = useRouter();

  const [openingChatUserId, setOpeningChatUserId] = useState<string | null>(
    null,
  );

  const { width } = useWindowDimensions();

  const [activeTab, setActiveTab] = useState<MainTab>("search");

  const [activeRequestTab, setActiveRequestTab] =
    useState<RequestTab>("incoming");

  const [searchText, setSearchText] = useState("");

  const debouncedSearch = useDebouncedValue(searchText, 400);

  const [searchResults, setSearchResults] = useState<FriendUser[]>([]);

  const [friends, setFriends] = useState<FriendUser[]>([]);

  const [incomingRequests, setIncomingRequests] = useState<FriendRequest[]>([]);

  const [outgoingRequests, setOutgoingRequests] = useState<FriendRequest[]>([]);

  const [sentReceiverIds, setSentReceiverIds] = useState<Set<string>>(
    new Set(),
  );

  const [sendingReceiverId, setSendingReceiverId] = useState<string | null>(
    null,
  );

  const [activeRequestAction, setActiveRequestAction] = useState<string | null>(
    null,
  );

  const [isSearching, setIsSearching] = useState(false);

  const [isLoadingData, setIsLoadingData] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const horizontalPadding = width < 380 ? SPACING.lg : SPACING.xl;

  const loadRequests = useCallback(async (): Promise<void> => {
    const [incoming, outgoing] = await Promise.all([
      getIncomingRequests(),
      getOutgoingRequests(),
    ]);

    setIncomingRequests(incoming);
    setOutgoingRequests(outgoing);

    setSentReceiverIds(new Set(outgoing.map((request) => request.receiver.id)));
  }, []);

  const loadFriends = useCallback(async (): Promise<void> => {
    const result = await getFriendsRequest();

    setFriends(result);
  }, []);

  const loadScreenData = useCallback(async (): Promise<void> => {
    try {
      setIsLoadingData(true);

      await Promise.all([loadRequests(), loadFriends()]);
    } catch (error) {
      Alert.alert("Unable to load players", getApiErrorMessage(error));
    } finally {
      setIsLoadingData(false);
    }
  }, [loadFriends, loadRequests]);

  useFocusEffect(
    useCallback(() => {
      void loadScreenData();
    }, [loadScreenData]),
  );

  useEffect(() => {
    const normalizedQuery = debouncedSearch.trim();

    if (normalizedQuery.length < MINIMUM_SEARCH_LENGTH) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let requestIsActive = true;

    async function runSearch(): Promise<void> {
      try {
        setIsSearching(true);

        const result = await searchUsersRequest(normalizedQuery);

        if (requestIsActive) {
          setSearchResults(result.users);
        }
      } catch (error) {
        if (requestIsActive) {
          Alert.alert("Search failed", getApiErrorMessage(error));
        }
      } finally {
        if (requestIsActive) {
          setIsSearching(false);
        }
      }
    }

    void runSearch();

    return () => {
      requestIsActive = false;
    };
  }, [debouncedSearch]);

  useEffect(() => {
    const socket = getSocket();

    if (!socket) {
      return;
    }

    function handlePresenceUpdate(payload: PresenceUpdatedPayload): void {
      if (!payload.userId || !isUserStatus(payload.status)) {
        return;
      }

      function updateUsers(users: FriendUser[]): FriendUser[] {
        return users.map((user) =>
          user.id === payload.userId
            ? {
                ...user,
                status: payload.status,
                lastSeenAt: payload.lastSeenAt,
              }
            : user,
        );
      }

      setFriends(updateUsers);
      setSearchResults(updateUsers);

      setIncomingRequests((current) =>
        current.map((request) => ({
          ...request,

          sender:
            request.sender.id === payload.userId
              ? {
                  ...request.sender,
                  status: payload.status,
                  lastSeenAt: payload.lastSeenAt,
                }
              : request.sender,

          receiver:
            request.receiver.id === payload.userId
              ? {
                  ...request.receiver,
                  status: payload.status,
                  lastSeenAt: payload.lastSeenAt,
                }
              : request.receiver,
        })),
      );

      setOutgoingRequests((current) =>
        current.map((request) => ({
          ...request,

          sender:
            request.sender.id === payload.userId
              ? {
                  ...request.sender,
                  status: payload.status,
                  lastSeenAt: payload.lastSeenAt,
                }
              : request.sender,

          receiver:
            request.receiver.id === payload.userId
              ? {
                  ...request.receiver,
                  status: payload.status,
                  lastSeenAt: payload.lastSeenAt,
                }
              : request.receiver,
        })),
      );
    }

    socket.on("presence:updated", handlePresenceUpdate);

    return () => {
      socket.off("presence:updated", handlePresenceUpdate);
    };
  }, []);

  async function handleOpenChat(friend: FriendUser): Promise<void> {
    try {
      console.log("Opening chat with:", friend.id);

      const conversation = await createPrivateConversation(friend.id);

      router.push({
        pathname: "/conversations/[conversationId]",
        params: {
          conversationId: conversation.id,
        },
      });
    } catch (error: any) {
      console.log("Create conversation error:", error.response?.data ?? error);

      Alert.alert(
        "Unable to open chat",
        error.response?.data?.message ?? "Failed to create conversation.",
      );
    }
  }
  async function handleRefresh(): Promise<void> {
    try {
      setIsRefreshing(true);

      await loadScreenData();
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSendRequest(user: FriendUser): Promise<void> {
    try {
      setSendingReceiverId(user.id);

      await sendFriendRequest(user.id);

      setSentReceiverIds((current) => {
        const next = new Set(current);
        next.add(user.id);
        return next;
      });

      await loadRequests();
    } catch (error) {
      Alert.alert("Unable to send request", getApiErrorMessage(error));
    } finally {
      setSendingReceiverId(null);
    }
  }

  async function handleAccept(request: FriendRequest): Promise<void> {
    try {
      setActiveRequestAction(`${request.id}:accept`);

      await acceptFriendRequest(request.id);

      await Promise.all([loadRequests(), loadFriends()]);
    } catch (error) {
      Alert.alert("Unable to accept request", getApiErrorMessage(error));
    } finally {
      setActiveRequestAction(null);
    }
  }

  async function handleReject(request: FriendRequest): Promise<void> {
    try {
      setActiveRequestAction(`${request.id}:reject`);

      await rejectFriendRequest(request.id);

      await loadRequests();
    } catch (error) {
      Alert.alert("Unable to reject request", getApiErrorMessage(error));
    } finally {
      setActiveRequestAction(null);
    }
  }

  async function handleCancel(request: FriendRequest): Promise<void> {
    try {
      setActiveRequestAction(`${request.id}:cancel`);

      await cancelFriendRequest(request.id);

      await loadRequests();
    } catch (error) {
      Alert.alert("Unable to cancel request", getApiErrorMessage(error));
    } finally {
      setActiveRequestAction(null);
    }
  }

  function handleRemoveFriend(friend: FriendUser): void {
    Alert.alert(
      "Remove friend",
      `Remove ${friend.username} from your friends?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",

          onPress: () => {
            void (async () => {
              try {
                await removeFriendRequest(friend.id);

                setFriends((current) =>
                  current.filter((item) => item.id !== friend.id),
                );
              } catch (error) {
                Alert.alert(
                  "Unable to remove friend",
                  getApiErrorMessage(error),
                );
              }
            })();
          },
        },
      ],
    );
  }

  const displayedRequests =
    activeRequestTab === "incoming" ? incomingRequests : outgoingRequests;

  function renderSearchContent() {
    return (
      <>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search username or email"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />

          {searchText ? (
            <Pressable onPress={() => setSearchText("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={COLORS.textMuted}
              />
            </Pressable>
          ) : null}
        </View>

        {isSearching ? (
          <ActivityIndicator color={COLORS.primary} style={styles.loader} />
        ) : null}

        {!isSearching &&
        debouncedSearch.trim().length < MINIMUM_SEARCH_LENGTH ? (
          <EmptyState
            icon="search-outline"
            title="Find players"
            message="Enter at least two characters to search by username or email."
          />
        ) : null}

        {!isSearching &&
        debouncedSearch.trim().length >= MINIMUM_SEARCH_LENGTH &&
        searchResults.length === 0 ? (
          <EmptyState
            icon="person-remove-outline"
            title="No players found"
            message="Try another username or email address."
          />
        ) : null}

        <View style={styles.listGap}>
          {searchResults.map((user) => (
            <UserSearchCard
              key={user.id}
              user={user}
              isSending={sendingReceiverId === user.id}
              requestSent={
                sentReceiverIds.has(user.id) ||
                friends.some((friend) => friend.id === user.id)
              }
              onSendRequest={handleSendRequest}
            />
          ))}
        </View>
      </>
    );
  }

  function renderRequestContent() {
    return (
      <>
        <View style={styles.requestTabs}>
          <RequestTabButton
            title="Incoming"
            count={incomingRequests.length}
            active={activeRequestTab === "incoming"}
            onPress={() => setActiveRequestTab("incoming")}
          />

          <RequestTabButton
            title="Outgoing"
            count={outgoingRequests.length}
            active={activeRequestTab === "outgoing"}
            onPress={() => setActiveRequestTab("outgoing")}
          />
        </View>

        {displayedRequests.length === 0 ? (
          <EmptyState
            icon="mail-open-outline"
            title={
              activeRequestTab === "incoming"
                ? "No incoming requests"
                : "No outgoing requests"
            }
            message={
              activeRequestTab === "incoming"
                ? "New friend requests will appear here."
                : "Requests you send will appear here."
            }
          />
        ) : null}

        <View style={styles.listGap}>
          {displayedRequests.map((request) => (
            <FriendRequestCard
              key={request.id}
              request={request}
              direction={activeRequestTab}
              activeAction={activeRequestAction}
              onAccept={handleAccept}
              onReject={handleReject}
              onCancel={handleCancel}
            />
          ))}
        </View>
      </>
    );
  }

  function renderFriendsContent() {
    return (
      <>
        {friends.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No friends yet"
            message="Search for players and send your first friend request."
          />
        ) : null}

        <View style={styles.listGap}>
          {friends.map((friend) => (
            <FriendCard
              key={friend.id}
              friend={friend}
              onRemove={handleRemoveFriend}
              onMessage={handleOpenChat}
            />
          ))}
        </View>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={[activeTab]}
        keyExtractor={(item) => item}
        renderItem={() => (
          <View
            style={[
              styles.content,
              {
                maxWidth: LAYOUT.maxContentWidth,
                paddingHorizontal: horizontalPadding,
              },
            ]}
          >
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Community</Text>

              <Text style={styles.title}>Players & Friends</Text>

              <Text style={styles.subtitle}>
                Find players, manage requests and see who is online.
              </Text>
            </View>

            <View style={styles.mainTabs}>
              <MainTabButton
                title="Search"
                icon="search-outline"
                active={activeTab === "search"}
                onPress={() => setActiveTab("search")}
              />

              <MainTabButton
                title="Requests"
                icon="mail-outline"
                badge={incomingRequests.length}
                active={activeTab === "requests"}
                onPress={() => setActiveTab("requests")}
              />

              <MainTabButton
                title="Friends"
                icon="people-outline"
                badge={friends.length}
                active={activeTab === "friends"}
                onPress={() => setActiveTab("friends")}
              />
            </View>

            {isLoadingData ? (
              <ActivityIndicator color={COLORS.primary} style={styles.loader} />
            ) : null}

            {activeTab === "search" ? renderSearchContent() : null}

            {activeTab === "requests" ? renderRequestContent() : null}

            {activeTab === "friends" ? renderFriendsContent() : null}

            <View style={styles.bottomSpace} />
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={[COLORS.primary]}
          />
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

interface EmptyStateProps {
  icon:
    | "search-outline"
    | "person-remove-outline"
    | "mail-open-outline"
    | "people-outline";

  title: string;
  message: string;
}

function EmptyState({ icon, title, message }: EmptyStateProps) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={30} color={COLORS.primary} />
      </View>

      <Text style={styles.emptyTitle}>{title}</Text>

      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

interface MainTabButtonProps {
  title: string;
  icon: "search-outline" | "mail-outline" | "people-outline";

  active: boolean;
  badge?: number;
  onPress: () => void;
}

function MainTabButton({
  title,
  icon,
  active,
  badge,
  onPress,
}: MainTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.mainTabButton, active && styles.activeMainTabButton]}
    >
      <Ionicons
        name={icon}
        size={18}
        color={active ? COLORS.white : COLORS.textSecondary}
      />

      <Text style={[styles.mainTabText, active && styles.activeMainTabText]}>
        {title}
      </Text>

      {badge ? (
        <View style={[styles.badge, active && styles.activeBadge]}>
          <Text style={[styles.badgeText, active && styles.activeBadgeText]}>
            {badge}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

interface RequestTabButtonProps {
  title: string;
  count: number;
  active: boolean;
  onPress: () => void;
}

function RequestTabButton({
  title,
  count,
  active,
  onPress,
}: RequestTabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.requestTabButton, active && styles.activeRequestTabButton]}
    >
      <Text
        style={[styles.requestTabText, active && styles.activeRequestTabText]}
      >
        {title} ({count})
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  listContent: {
    flexGrow: 1,
    alignItems: "center",
  },

  content: {
    width: "100%",
    paddingTop: SPACING.lg,
  },

  header: {
    marginBottom: SPACING.xl,
  },

  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
    textTransform: "uppercase",
  },

  title: {
    marginTop: 3,
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  subtitle: {
    marginTop: SPACING.sm,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },

  mainTabs: {
    padding: SPACING.xs,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
  },

  mainTabButton: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  activeMainTabButton: {
    backgroundColor: COLORS.primary,
  },

  mainTabText: {
    marginLeft: SPACING.xs,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.textSecondary,
  },

  activeMainTabText: {
    color: COLORS.white,
  },

  badge: {
    minWidth: 20,
    height: 20,
    marginLeft: SPACING.xs,
    paddingHorizontal: 5,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  activeBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.primary,
  },

  activeBadgeText: {
    color: COLORS.white,
  },

  searchContainer: {
    minHeight: 54,
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    minHeight: 52,
    marginHorizontal: SPACING.sm,
    fontSize: 14,
    color: COLORS.textPrimary,
  },

  loader: {
    marginTop: SPACING.xl,
  },

  requestTabs: {
    marginTop: SPACING.xl,
    padding: SPACING.xs,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
  },

  requestTabButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  activeRequestTabButton: {
    backgroundColor: COLORS.surface,
  },

  requestTabText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },

  activeRequestTabText: {
    color: COLORS.primary,
  },

  listGap: {
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },

  emptyState: {
    marginTop: SPACING.xxxl,
    paddingHorizontal: SPACING.xxl,
    alignItems: "center",
  },

  emptyIcon: {
    width: 68,
    height: 68,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    marginTop: SPACING.lg,
    fontSize: 17,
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

  bottomSpace: {
    height: SPACING.xxxl,
  },
});
