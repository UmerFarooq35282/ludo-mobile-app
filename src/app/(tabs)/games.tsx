import Ionicons from "@expo/vector-icons/Ionicons";

import { type Href, useFocusEffect, useRouter } from "expo-router";

import { useCallback, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { GameHistoryCard } from "@/components/game/GameHistoryCard";

import { GameInvitationsSection } from "@/components/game-invite/GameInvitationsSection";
import { GameModeCard } from "@/components/game/GameModeCard";
import { MatchmakingModal } from "@/components/game/MatchmakingModal";

import { useAuth } from "@/features/auth/AuthContext";

import { getApiErrorMessage } from "@/services/api/api-error";

import {
  createGameRequest,
  findMatchRequest,
  getMyGamesRequest,
  joinGameRequest,
  leaveGameRequest,
} from "@/services/api/game.service";

import type { GameMode, GameRoom, GameVisibility } from "@/types/game";

import { COLORS, LAYOUT, RADIUS, SHADOWS, SPACING } from "@/theme";

function normalizeRoomCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export default function GamesLobbyScreen() {
  const router = useRouter();

  const { user } = useAuth();

  const [selectedMode, setSelectedMode] = useState<GameMode>("TWO_PLAYER");

  const [selectedVisibility, setSelectedVisibility] =
    useState<GameVisibility>("PRIVATE");

  const [roomCode, setRoomCode] = useState("");

  const [games, setGames] = useState<GameRoom[]>([]);

  const [isLoadingGames, setIsLoadingGames] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isCreating, setIsCreating] = useState(false);

  const [isJoining, setIsJoining] = useState(false);

  const [isMatchmaking, setIsMatchmaking] = useState(false);

  const matchmakingAttemptRef = useRef<{
    cancelled: boolean;
  } | null>(null);

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  const displayName = user?.username?.trim() || "Player";

  const activeGames = useMemo(
    () => games.filter((game) => game.status !== "CANCELLED"),
    [games],
  );

  const loadGames = useCallback(
    async (showErrorAlert = true): Promise<void> => {
      try {
        const result = await getMyGamesRequest();

        setGames(result.games);
      } catch (error) {
        if (showErrorAlert) {
          Alert.alert("Unable to load games", getApiErrorMessage(error));
        }
      } finally {
        setIsLoadingGames(false);
        setHasLoadedOnce(true);
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      if (!hasLoadedOnce) {
        setIsLoadingGames(true);
      }

      void loadGames();

      return undefined;
    }, [hasLoadedOnce, loadGames]),
  );

  const openGame = useCallback(
    (game: GameRoom): void => {
      const destination = `/games/${encodeURIComponent(game.roomCode)}` as Href;

      router.push(destination);
    },
    [router],
  );

  async function handleCreateGame(): Promise<void> {
    if (isCreating || isJoining) {
      return;
    }

    try {
      setIsCreating(true);

      const game = await createGameRequest({
        mode: selectedMode,
        visibility: selectedVisibility,
      });

      openGame(game);
    } catch (error) {
      Alert.alert("Unable to create game", getApiErrorMessage(error));
    } finally {
      setIsCreating(false);
    }
  }

  async function handleJoinGame(): Promise<void> {
    const normalizedRoomCode = normalizeRoomCode(roomCode);

    if (!normalizedRoomCode) {
      Alert.alert(
        "Room code required",
        "Enter the room code shared by your friend.",
      );

      return;
    }

    if (isJoining || isCreating) {
      return;
    }

    try {
      setIsJoining(true);

      const game = await joinGameRequest({
        roomCode: normalizedRoomCode,
      });

      setRoomCode("");

      openGame(game);
    } catch (error) {
      Alert.alert("Unable to join game", getApiErrorMessage(error));
    } finally {
      setIsJoining(false);
    }
  }

  async function handleFindOpponent(): Promise<void> {
    if (isMatchmaking || isCreating || isJoining) {
      return;
    }

    const attempt = {
      cancelled: false,
    };

    matchmakingAttemptRef.current = attempt;

    try {
      setIsMatchmaking(true);

      const game = await findMatchRequest({
        mode: selectedMode,
      });

      if (attempt.cancelled) {
        try {
          await leaveGameRequest(game.roomCode);
        } catch (leaveError) {
          console.error(
            "Unable to leave cancelled matchmaking room:",
            leaveError,
          );
        }
        await loadGames(false);
        return;
      }

      openGame(game);
    } catch (error) {
      if (!attempt.cancelled) {
        Alert.alert("Unable to find opponent", getApiErrorMessage(error));
      }
    } finally {
      if (matchmakingAttemptRef.current === attempt) {
        matchmakingAttemptRef.current = null;
        setIsMatchmaking(false);
      }
    }
  }

  function handleCancelMatchmaking(): void {
    if (matchmakingAttemptRef.current) {
      matchmakingAttemptRef.current.cancelled = true;
    }

    setIsMatchmaking(false);
  }

  async function handleRefresh(): Promise<void> {
    if (isRefreshing) {
      return;
    }

    try {
      setIsRefreshing(true);

      await loadGames(false);
    } catch (error) {
      Alert.alert("Unable to refresh games", getApiErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList<GameRoom>
        data={activeGames}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <GameHistoryCard game={item} onPress={openGame} />
        )}
        ItemSeparatorComponent={() => <View style={styles.listSeparator} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Online Ludo</Text>

              <Text style={styles.title}>Welcome, {displayName}</Text>

              <Text style={styles.subtitle}>
                Create a new Ludo room, join your friends or continue an
                existing match.
              </Text>
            </View>

            <View style={styles.heroCard}>
              <View style={styles.heroContent}>
                <Text style={styles.heroEyebrow}>Ready to play?</Text>

                <Text style={styles.heroTitle}>
                  Build your room and challenge your friends.
                </Text>

                <Text style={styles.heroDescription}>
                  Select a game mode, share the room code and prepare for
                  battle.
                </Text>
              </View>

              <View style={styles.heroIcon}>
                <Ionicons name="dice-outline" size={42} color={COLORS.white} />
              </View>
            </View>

            <Text style={styles.sectionTitle}>Choose game mode</Text>

            <View style={styles.modeRow}>
              <GameModeCard
                mode="TWO_PLAYER"
                selected={selectedMode === "TWO_PLAYER"}
                onPress={setSelectedMode}
              />

              <View style={styles.modeGap} />

              <GameModeCard
                mode="FOUR_PLAYER"
                selected={selectedMode === "FOUR_PLAYER"}
                onPress={setSelectedMode}
              />
            </View>

            <Text style={styles.sectionTitle}>Room visibility</Text>

            <View style={styles.visibilityRow}>
              <VisibilityButton
                title="Private"
                subtitle="Room code required"
                icon="lock-closed-outline"
                selected={selectedVisibility === "PRIVATE"}
                onPress={() => {
                  setSelectedVisibility("PRIVATE");
                }}
              />

              <VisibilityButton
                title="Public"
                subtitle="Open matchmaking room"
                icon="globe-outline"
                selected={selectedVisibility === "PUBLIC"}
                onPress={() => {
                  setSelectedVisibility("PUBLIC");
                }}
              />
            </View>

            <Pressable
              disabled={isCreating || isJoining}
              onPress={() => {
                void handleCreateGame();
              }}
              style={({ pressed }) => [
                styles.createButton,

                pressed && styles.pressedButton,

                (isCreating || isJoining) && styles.disabledButton,
              ]}
            >
              {isCreating ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="add-circle-outline"
                    size={21}
                    color={COLORS.white}
                  />

                  <Text style={styles.createButtonText}>Create Game</Text>
                </>
              )}
            </Pressable>

            <Pressable
              disabled={isMatchmaking || isCreating || isJoining}
              onPress={() => {
                void handleFindOpponent();
              }}
              style={({ pressed }) => [
                styles.matchmakingButton,

                pressed && styles.pressedButton,

                (isMatchmaking || isCreating || isJoining) &&
                  styles.disabledButton,
              ]}
            >
              {isMatchmaking ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <>
                  <Ionicons
                    name="search-outline"
                    size={21}
                    color={COLORS.primary}
                  />

                  <View style={styles.matchmakingButtonContent}>
                    <Text style={styles.matchmakingButtonText}>
                      Find Opponent
                    </Text>

                    <Text style={styles.matchmakingButtonSubtitle}>
                      Join a public{" "}
                      {selectedMode === "TWO_PLAYER" ? "2-player" : "4-player"}{" "}
                      match
                    </Text>
                  </View>

                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color={COLORS.primary}
                  />
                </>
              )}
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>OR JOIN A ROOM</Text>

              <View style={styles.divider} />
            </View>

            <View style={styles.joinCard}>
              <View style={styles.joinHeader}>
                <View style={styles.joinIcon}>
                  <Ionicons
                    name="enter-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.joinHeaderText}>
                  <Text style={styles.joinTitle}>Join with code</Text>

                  <Text style={styles.joinSubtitle}>
                    Enter the room code shared by your friend.
                  </Text>
                </View>
              </View>

              <View style={styles.joinRow}>
                <TextInput
                  value={roomCode}
                  onChangeText={(value) => {
                    setRoomCode(normalizeRoomCode(value));
                  }}
                  onSubmitEditing={() => {
                    void handleJoinGame();
                  }}
                  placeholder="ROOM CODE"
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  returnKeyType="go"
                  editable={!isJoining && !isCreating}
                  maxLength={10}
                  style={styles.roomCodeInput}
                />

                <Pressable
                  disabled={isJoining || isCreating || !roomCode.trim()}
                  onPress={() => {
                    void handleJoinGame();
                  }}
                  style={({ pressed }) => [
                    styles.joinButton,

                    pressed && styles.pressedButton,

                    (isJoining || isCreating || !roomCode.trim()) &&
                      styles.disabledButton,
                  ]}
                >
                  {isJoining ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Ionicons
                      name="arrow-forward"
                      size={21}
                      color={COLORS.white}
                    />
                  )}
                </Pressable>
              </View>
            </View>

            <GameInvitationsSection />

            <View style={styles.recentHeader}>
              <View style={styles.recentHeaderContent}>
                <Text style={styles.sectionTitle}>Your games</Text>

                <Text style={styles.recentSubtitle}>
                  Resume waiting, active or completed matches.
                </Text>
              </View>

              <View style={styles.gameCountBadge}>
                <Text style={styles.gameCountText}>{activeGames.length}</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoadingGames ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="large" color={COLORS.primary} />

              <Text style={styles.loadingText}>Loading your games...</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="game-controller-outline"
                  size={31}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.emptyTitle}>No games yet</Text>

              <Text style={styles.emptyMessage}>
                Create a new game or join a room using your friend&apos;s code.
              </Text>
            </View>
          )
        }
        ListFooterComponent={<View style={styles.footerSpace} />}
        contentContainerStyle={[
          styles.content,
          {
            maxWidth: LAYOUT.maxContentWidth,
          },
        ]}
      />

      <MatchmakingModal
        visible={isMatchmaking}
        mode={selectedMode}
        onCancel={handleCancelMatchmaking}
      />
    </SafeAreaView>
  );
}

interface VisibilityButtonProps {
  title: string;
  subtitle: string;

  icon: "lock-closed-outline" | "globe-outline";

  selected: boolean;
  onPress: () => void;
}

function VisibilityButton({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: VisibilityButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.visibilityButton,

        selected && styles.selectedVisibilityButton,

        pressed && styles.pressedButton,
      ]}
    >
      <View
        style={[
          styles.visibilityIcon,

          selected && styles.selectedVisibilityIcon,
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={selected ? COLORS.white : COLORS.primary}
        />
      </View>

      <View style={styles.visibilityContent}>
        <Text
          style={[
            styles.visibilityText,

            selected && styles.selectedVisibilityText,
          ]}
        >
          {title}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            styles.visibilitySubtitle,

            selected && styles.selectedVisibilitySubtitle,
          ]}
        >
          {subtitle}
        </Text>
      </View>
    </Pressable>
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
    maxWidth: 440,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },

  heroCard: {
    padding: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    ...SHADOWS.small,
  },

  heroContent: {
    flex: 1,
  },

  heroEyebrow: {
    fontSize: 10,
    fontWeight: "900",
    color: "rgba(255,255,255,0.72)",
    textTransform: "uppercase",
  },

  heroTitle: {
    marginTop: 5,
    maxWidth: 300,
    fontSize: 20,
    lineHeight: 27,
    fontWeight: "900",
    color: COLORS.white,
  },

  heroDescription: {
    marginTop: SPACING.sm,
    maxWidth: 320,
    fontSize: 12,
    lineHeight: 18,
    color: "rgba(255,255,255,0.75)",
  },

  heroIcon: {
    width: 74,
    height: 74,
    marginLeft: SPACING.md,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: {
    marginTop: SPACING.xxl,
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  modeRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
  },

  modeGap: {
    width: SPACING.md,
  },

  visibilityRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
  },

  visibilityButton: {
    flex: 1,
    minHeight: 72,
    padding: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  selectedVisibilityButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  visibilityIcon: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedVisibilityIcon: {
    backgroundColor: "rgba(255,255,255,0.16)",
  },

  visibilityContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },

  visibilityText: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  selectedVisibilityText: {
    color: COLORS.white,
  },

  visibilitySubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: COLORS.textMuted,
  },

  selectedVisibilitySubtitle: {
    color: "rgba(255,255,255,0.7)",
  },

  createButton: {
    minHeight: 54,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.small,
  },

  createButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.white,
  },

  pressedButton: {
    opacity: 0.75,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  disabledButton: {
    opacity: 0.5,
  },

  dividerRow: {
    marginVertical: SPACING.xxl,
    flexDirection: "row",
    alignItems: "center",
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    marginHorizontal: SPACING.md,
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.textMuted,
  },

  joinCard: {
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  joinHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  joinIcon: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  joinHeaderText: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  joinTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  joinSubtitle: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },

  joinRow: {
    marginTop: SPACING.lg,
    flexDirection: "row",
  },

  roomCodeInput: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 2,
    color: COLORS.textPrimary,
  },

  joinButton: {
    width: 52,
    height: 50,
    marginLeft: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  recentHeader: {
    marginBottom: SPACING.md,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  recentHeaderContent: {
    flex: 1,
  },

  recentSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  gameCountBadge: {
    minWidth: 28,
    height: 28,
    marginLeft: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  gameCountText: {
    fontSize: 11,
    fontWeight: "900",
    color: COLORS.primary,
  },

  listSeparator: {
    height: SPACING.md,
  },

  loadingState: {
    marginTop: SPACING.xxl,
    alignItems: "center",
  },

  loadingText: {
    marginTop: SPACING.md,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  emptyState: {
    marginTop: SPACING.xxl,
    paddingBottom: SPACING.xxxl,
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
    maxWidth: 290,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  footerSpace: {
    height: SPACING.xxl,
  },
  matchmakingButton: {
    minHeight: 62,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  matchmakingButtonContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },

  matchmakingButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.primary,
  },

  matchmakingButtonSubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: COLORS.textSecondary,
  },
});
