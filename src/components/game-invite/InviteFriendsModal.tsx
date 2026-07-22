import Ionicons from "@expo/vector-icons/Ionicons";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { loadInviteableFriends } from "@/features/game-invite/gameInviteFriends.adapter";

import { sendGameInviteSocket } from "@/features/game-invite/gameInvite.socket";

import {
  createGameInviteRequest,
  getSentGameInvitesRequest,
} from "@/services/api/gameInvite.service";

import { getSocket } from "@/services/socket/socket-client";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { InviteableGameFriend } from "@/types/game-invite";

interface InviteFriendsModalProps {
  visible: boolean;
  roomCode: string;
  currentUserId: string;
  joinedPlayerIds: string[];
  isRoomFull: boolean;
  onClose: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    console.log(error);
    return error.message;
  }

  return "Unable to send the game invitation.";
}

function getInitial(username: string): string {
  return username.trim().charAt(0).toUpperCase() || "P";
}

export function InviteFriendsModal({
  visible,
  roomCode,
  currentUserId,
  joinedPlayerIds,
  isRoomFull,
  onClose,
}: InviteFriendsModalProps) {
  const [friends, setFriends] = useState<InviteableGameFriend[]>([]);

  const [searchQuery, setSearchQuery] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [sendingFriendId, setSendingFriendId] = useState<string | null>(null);

  const [sentFriendIds, setSentFriendIds] = useState<Set<string>>(
    () => new Set(),
  );

  const joinedPlayerIdSet = useMemo(
    () => new Set(joinedPlayerIds.map((playerId) => playerId.toString())),
    [joinedPlayerIds],
  );

  const loadModalData = useCallback(async (): Promise<void> => {
    if (!visible || !currentUserId) {
      return;
    }

    try {
      setIsLoading(true);

      const [loadedFriends, sentInvitesResult] = await Promise.all([
        loadInviteableFriends(currentUserId),

        getSentGameInvitesRequest(1, 100),
      ]);

      setFriends(
        loadedFriends.filter((friend) => !joinedPlayerIdSet.has(friend.id)),
      );

      const now = Date.now();

      const pendingRecipientIds = sentInvitesResult.invitations
        .filter(
          (invite) =>
            invite.roomCode === roomCode &&
            invite.status === "PENDING" &&
            new Date(invite.expiresAt).getTime() > now,
        )
        .map((invite) => invite.recipient.id);

      setSentFriendIds(new Set(pendingRecipientIds));
    } catch (error) {
      console.error("Unable to load inviteable friends:", error);

      Alert.alert("Unable to load friends", getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId, joinedPlayerIdSet, roomCode, visible]);

  useEffect(() => {
    if (visible) {
      setSearchQuery("");
      void loadModalData();
    }
  }, [loadModalData, visible]);

  const filteredFriends = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return friends.filter((friend) => {
      if (joinedPlayerIdSet.has(friend.id)) {
        return false;
      }

      if (!normalizedSearch) {
        return true;
      }

      return friend.username.toLowerCase().includes(normalizedSearch);
    });
  }, [friends, joinedPlayerIdSet, searchQuery]);

  const handleInvite = useCallback(
    async (friend: InviteableGameFriend): Promise<void> => {
      if (isRoomFull || sendingFriendId || sentFriendIds.has(friend.id)) {
        return;
      }

      try {
        setSendingFriendId(friend.id);

        const socket = getSocket();

        if (socket?.connected) {
          await sendGameInviteSocket(friend.id, roomCode);
        } else {
          await createGameInviteRequest({
            recipientId: friend.id,
            roomCode,
          });
        }

        setSentFriendIds((currentIds) => {
          const nextIds = new Set(currentIds);

          nextIds.add(friend.id);

          return nextIds;
        });
      } catch (error) {
        Alert.alert("Unable to send invitation", getErrorMessage(error));

        /*
         * Reload sent invitations in case the
         * server says a pending invite already
         * exists.
         */
        void loadModalData();
      } finally {
        setSendingFriendId(null);
      }
    },
    [isRoomFull, loadModalData, roomCode, sendingFriendId, sentFriendIds],
  );

  function renderFriend({ item }: { item: InviteableGameFriend }) {
    const isSending = sendingFriendId === item.id;

    const hasBeenInvited = sentFriendIds.has(item.id);

    return (
      <View style={styles.friendCard}>
        <View style={styles.avatarWrapper}>
          {item.avatarUrl ? (
            <Image
              source={{
                uri: item.avatarUrl,
              }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarFallbackText}>
                {getInitial(item.username)}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.presenceDot,

              item.status === "ONLINE" ? styles.onlineDot : styles.offlineDot,
            ]}
          />
        </View>

        <View style={styles.friendInformation}>
          <Text style={styles.friendName} numberOfLines={1}>
            {item.username}
          </Text>

          <Text style={styles.friendStatus}>
            {item.status === "ONLINE" ? "Online now" : "Offline"}
          </Text>
        </View>

        <Pressable
          disabled={
            isRoomFull ||
            isSending ||
            hasBeenInvited ||
            Boolean(sendingFriendId && !isSending)
          }
          onPress={() => {
            void handleInvite(item);
          }}
          style={({ pressed }) => [
            styles.inviteButton,

            hasBeenInvited && styles.sentButton,

            (isRoomFull || isSending) && styles.disabledButton,

            pressed && !isSending && !hasBeenInvited && styles.pressedButton,
          ]}
        >
          {isSending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : hasBeenInvited ? (
            <>
              <Ionicons name="checkmark" size={16} color={COLORS.primary} />

              <Text style={styles.sentButtonText}>Sent</Text>
            </>
          ) : (
            <>
              <Ionicons name="paper-plane-outline" size={15} color="#FFFFFF" />

              <Text style={styles.inviteButtonText}>Invite</Text>
            </>
          )}
        </Pressable>
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons
                name="person-add-outline"
                size={22}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.headerInformation}>
              <Text style={styles.title}>Invite Friends</Text>

              <Text style={styles.subtitle}>Room {roomCode}</Text>
            </View>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          {isRoomFull ? (
            <View style={styles.roomFullBanner}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color="#A86600"
              />

              <Text style={styles.roomFullText}>
                This game room is already full.
              </Text>
            </View>
          ) : null}

          <View style={styles.searchContainer}>
            <Ionicons
              name="search-outline"
              size={20}
              color={COLORS.textMuted}
            />

            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search friends"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.searchInput}
            />

            {searchQuery ? (
              <Pressable
                onPress={() => {
                  setSearchQuery("");
                }}
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.textMuted}
                />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            data={filteredFriends}
            keyExtractor={(item) => item.id}
            renderItem={renderFriend}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={
              filteredFriends.length === 0
                ? styles.emptyListContent
                : styles.listContent
            }
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={() => {
                  void loadModalData();
                }}
                tintColor={COLORS.primary}
              />
            }
            ListEmptyComponent={
              isLoading ? (
                <View style={styles.emptyContainer}>
                  <ActivityIndicator size="large" color={COLORS.primary} />

                  <Text style={styles.emptyTitle}>Loading friends</Text>
                </View>
              ) : (
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIcon}>
                    <Ionicons
                      name="people-outline"
                      size={30}
                      color={COLORS.primary}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>No friends available</Text>

                  <Text style={styles.emptyDescription}>
                    Your friends may already be inside this game, or no friend
                    matches your search.
                  </Text>
                </View>
              )
            }
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.66)",
    justifyContent: "flex-end",
  },

  sheet: {
    height: "82%",
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  handle: {
    width: 46,
    height: 5,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    alignSelf: "center",
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.round,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerIcon: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  headerInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  title: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  subtitle: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },

  closeButton: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  roomFullBanner: {
    minHeight: 44,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
    backgroundColor: "#FFF7E6",
    borderWidth: 1,
    borderColor: "#F5D397",
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
  },

  roomFullText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontSize: 11,
    fontWeight: "700",
    color: "#A86600",
  },

  searchContainer: {
    minHeight: 50,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    marginHorizontal: SPACING.sm,
    fontSize: 13,
    color: COLORS.textPrimary,
  },

  listContent: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  friendCard: {
    minHeight: 72,
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  avatarWrapper: {
    position: "relative",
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

  presenceDot: {
    position: "absolute",
    right: 0,
    bottom: 1,
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: COLORS.surface,
    borderRadius: RADIUS.round,
  },

  onlineDot: {
    backgroundColor: "#28A745",
  },

  offlineDot: {
    backgroundColor: COLORS.textMuted,
  },

  friendInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  friendName: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  friendStatus: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.textSecondary,
  },

  inviteButton: {
    minWidth: 82,
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  inviteButtonText: {
    marginLeft: 5,
    fontSize: 10,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  sentButton: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },

  sentButtonText: {
    marginLeft: 4,
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.primary,
  },

  disabledButton: {
    opacity: 0.55,
  },

  pressedButton: {
    opacity: 0.76,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  emptyContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xxl,
    alignItems: "center",
    justifyContent: "center",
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
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
  },

  emptyDescription: {
    marginTop: SPACING.sm,
    maxWidth: 280,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
