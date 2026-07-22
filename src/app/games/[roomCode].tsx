import Ionicons from "@expo/vector-icons/Ionicons";

import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
  type Href,
} from "expo-router";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/features/auth/AuthContext";

import {
  joinGameSocket,
  leaveGameSocket,
  setGameReadySocket,
  startGameSocket,
  subscribeToGameUpdates,
} from "@/features/game/game.socket";

import { InviteFriendsModal } from "@/components/game-invite/InviteFriendsModal";
import { GamePlayPanel } from "@/components/game/GamePlayPanel";

import {
  canStartGame,
  getCurrentGamePlayer,
  getRequiredPlayerCount,
  isGameHost,
} from "@/features/game/game.utils";

import { getSocket } from "@/services/socket/socket-client";

import { getApiErrorMessage } from "@/services/api/api-error";

import { getGameRequest, leaveGameRequest } from "@/services/api/game.service";

import type { GamePlayer, GameRoom, PlayerColor } from "@/types/game";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

const GAMES_TAB_ROUTE = "/(tabs)/games" as Href;

const PLAYER_COLORS: Record<PlayerColor, string> = {
  RED: "#E5484D",
  GREEN: "#30A46C",
  YELLOW: "#F5B700",
  BLUE: "#3E63DD",
};

function normalizeRoomCode(value: string | string[] | undefined): string {
  const roomCode = Array.isArray(value) ? value[0] : value;

  return roomCode?.trim().toUpperCase() ?? "";
}

export default function GameRoomScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    roomCode?: string | string[];
  }>();

  const roomCode = normalizeRoomCode(params.roomCode);

  const { user: authUser } = useAuth();

  const currentUserId = authUser?.id ?? "";

  const [game, setGame] = useState<GameRoom | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isUpdatingReady, setIsUpdatingReady] = useState(false);

  const [isStarting, setIsStarting] = useState(false);

  const [isLeaving, setIsLeaving] = useState(false);

  const isLeavingRef = useRef(false);

  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);

  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);

  const activePlayers = useMemo(
    () => game?.players.filter((player) => player.status !== "LEFT") ?? [],
    [game?.players],
  );

  const joinedPlayerIds = useMemo(
    () => activePlayers.map((player) => player.user.id),
    [activePlayers],
  );

  const requiredPlayerCount = game ? getRequiredPlayerCount(game.mode) : 2;

  const isRoomFull = activePlayers.length >= requiredPlayerCount;

  const currentPlayer = useMemo(() => {
    if (!game || !currentUserId) {
      return null;
    }

    return getCurrentGamePlayer(game, currentUserId);
  }, [game, currentUserId]);

  const currentUserIsHost = useMemo(() => {
    if (!game || !currentUserId) {
      return false;
    }

    return isGameHost(game, currentUserId);
  }, [game, currentUserId]);

  const userCanStartGame = useMemo(() => {
    if (!game || !currentUserId) {
      return false;
    }

    return canStartGame(game, currentUserId);
  }, [game, currentUserId]);

  const loadGame = useCallback(async (): Promise<GameRoom> => {
    if (!roomCode) {
      throw new Error("A valid room code is required.");
    }

    const loadedGame = await getGameRequest(roomCode);

    setGame(loadedGame);

    return loadedGame;
  }, [roomCode]);

  const returnToGames = useCallback((): void => {
    router.replace("/games" as Href);
  }, [router]);

  const connectToRealtimeRoom = useCallback(async (): Promise<GameRoom> => {
    if (!roomCode) {
      throw new Error("A valid room code is required.");
    }

    const socketGame = await joinGameSocket(roomCode);

    setGame(socketGame);
    setIsRealtimeConnected(true);
    setRealtimeError(null);

    return socketGame;
  }, [roomCode]);

  useEffect(() => {
    if (!roomCode) {
      setIsLoading(false);
      return;
    }

    let isActive = true;

    const unsubscribe = subscribeToGameUpdates((updatedGame: GameRoom) => {
      if (
        !isActive ||
        isLeavingRef.current ||
        updatedGame.roomCode !== roomCode
      ) {
        return;
      }

      setGame(updatedGame);
    });

    async function initializeGameRoom(): Promise<void> {
      try {
        setIsLoading(true);
        setRealtimeError(null);

        const loadedGame = await getGameRequest(roomCode);

        if (!isActive) {
          return;
        }

        setGame(loadedGame);

        try {
          const socketGame = await joinGameSocket(roomCode);

          if (!isActive) {
            return;
          }

          setGame(socketGame);
          setIsRealtimeConnected(true);
          setRealtimeError(null);
        } catch (error) {
          if (!isActive) {
            return;
          }

          setIsRealtimeConnected(false);

          setRealtimeError(getApiErrorMessage(error));
        }
      } catch (error) {
        if (!isActive) {
          return;
        }

        Alert.alert("Unable to open game", getApiErrorMessage(error), [
          {
            text: "Go back",
            onPress: () => {
              router.back();
            },
          },
        ]);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void initializeGameRoom();

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [roomCode, router]);

  async function handleRefresh(): Promise<void> {
    if (isRefreshing) {
      return;
    }

    try {
      setIsRefreshing(true);

      await loadGame();

      try {
        await connectToRealtimeRoom();
      } catch (error) {
        setIsRealtimeConnected(false);

        setRealtimeError(getApiErrorMessage(error));
      }
    } catch (error) {
      Alert.alert("Unable to refresh game", getApiErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  const navigateToGames = useCallback((): void => {
    requestAnimationFrame(() => {
      router.replace(GAMES_TAB_ROUTE);
    });
  }, [router]);

  async function handleReadyToggle(): Promise<void> {
    if (
      !game ||
      !currentPlayer ||
      isUpdatingReady ||
      game.status !== "WAITING"
    ) {
      return;
    }

    const shouldBeReady = currentPlayer.status !== "READY";

    try {
      setIsUpdatingReady(true);

      const updatedGame = await setGameReadySocket(
        game.roomCode,
        shouldBeReady,
      );

      setGame(updatedGame);
    } catch (error) {
      Alert.alert("Unable to update ready status", getApiErrorMessage(error));
    } finally {
      setIsUpdatingReady(false);
    }
  }

  async function handleStartGame(): Promise<void> {
    if (!game || !userCanStartGame || isStarting) {
      return;
    }

    try {
      setIsStarting(true);

      const updatedGame = await startGameSocket(game.roomCode);

      setGame(updatedGame);
    } catch (error) {
      Alert.alert("Unable to start game", getApiErrorMessage(error));
    } finally {
      setIsStarting(false);
    }
  }

  const performLeaveGame = useCallback(async (): Promise<void> => {
    if (!game || isLeavingRef.current) {
      return;
    }

    isLeavingRef.current = true;
    setIsLeaving(true);

    try {
      const socket = getSocket();

      if (socket?.connected) {
        await leaveGameSocket(game.roomCode);
      } else {
        await leaveGameRequest(game.roomCode);
      }

      navigateToGames();
    } catch (error) {
      isLeavingRef.current = false;
      setIsLeaving(false);

      Alert.alert("Unable to leave match", getApiErrorMessage(error));
    }
  }, [game, navigateToGames]);

  const confirmLeaveGame = useCallback((): void => {
    if (!game || isLeavingRef.current) {
      return;
    }

    const hostId = typeof game.host === "string" ? game.host : game.host.id;

    const isWaitingHost = game.status === "WAITING" && hostId === currentUserId;

    const isActiveMatch = game.status === "IN_PROGRESS";

    Alert.alert(
      isWaitingHost ? "Cancel this room?" : "Are you leaving?",

      isWaitingHost
        ? "You are the host. Leaving will cancel this room and invalidate all pending invitations."
        : isActiveMatch
          ? "Leaving now will remove you from the match. Your opponent may be declared the winner."
          : "Are you sure you want to leave this game?",

      [
        {
          text: "Keep Playing",
          style: "cancel",
        },
        {
          text: isWaitingHost ? "Cancel Room" : "Leave Match",

          style: "destructive",

          onPress: () => {
            void performLeaveGame();
          },
        },
      ],
    );
  }, [currentUserId, game, isLeaving, performLeaveGame]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          confirmLeaveGame();

          /*
           * true ka matlab default navigation
           * operation ko block kar diya gaya.
           */
          return true;
        },
      );

      return () => {
        subscription.remove();
      };
    }, [confirmLeaveGame]),
  );

  async function handleShareRoom(): Promise<void> {
    if (!game) {
      return;
    }

    try {
      await Share.share({
        title: "Join my Ludo game",

        message:
          "Join my Ludo game.\n\n" +
          `Room code: ${game.roomCode}\n` +
          `Game mode: ${
            game.mode === "TWO_PLAYER" ? "2 Players" : "4 Players"
          }`,
      });
    } catch (error) {
      Alert.alert("Unable to share room", getApiErrorMessage(error));
    }
  }

  async function handleLeaveGame(): Promise<void> {
    if (!game || isLeaving) {
      return;
    }

    try {
      setIsLeaving(true);

      if (isRealtimeConnected) {
        await leaveGameSocket(game.roomCode);
      } else {
        await leaveGameRequest(game.roomCode);
      }

      router.back();
    } catch (error) {
      Alert.alert("Unable to leave game", getApiErrorMessage(error));
    } finally {
      setIsLeaving(false);
    }
  }

  if (!roomCode) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerState}>
          <Ionicons name="warning-outline" size={40} color={COLORS.primary} />

          <Text style={styles.stateTitle}>Invalid room code</Text>

          <Text style={styles.stateMessage}>
            This game room link does not contain a valid room code.
          </Text>

          <Pressable
            onPress={() => {
              router.back();
            }}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading || !game) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen
          options={{
            title: "Game Room",
          }}
        />

        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />

          <Text style={styles.loadingText}>Opening game room...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (game.status === "IN_PROGRESS" || game.status === "COMPLETED") {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen
          options={{
            title: game.roomCode,
            headerBackVisible: false,
            gestureEnabled: false,

            headerLeft: () => (
              <Pressable
                disabled={isLeaving}
                onPress={confirmLeaveGame}
                style={styles.headerBackButton}
              >
                <Ionicons
                  name="chevron-back"
                  size={22}
                  color={isLeaving ? COLORS.textMuted : COLORS.textPrimary}
                />

                <Text
                  style={[
                    styles.headerBackText,

                    isLeaving && styles.headerBackTextDisabled,
                  ]}
                >
                  Leave
                </Text>
              </Pressable>
            ),
          }}
        />

        <GamePlayPanel
          game={game}
          currentUserId={currentUserId}
          onGameChange={(updatedGame) => {
            if (!isLeavingRef.current) {
              setGame(updatedGame);
            }
          }}
          onLeave={
            game.status === "COMPLETED" ? navigateToGames : confirmLeaveGame
          }
        />
      </SafeAreaView>
    );
  }

  const playerSlots = Array.from(
    {
      length: requiredPlayerCount,
    },
    (_, index) => game.players[index] ?? null,
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: game.roomCode,
          headerBackTitle: "Games",
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={[COLORS.primary]}
          />
        }
      >
        <View style={styles.headerRow}>
          <View style={styles.headerContent}>
            <Text style={styles.eyebrow}>
              {game.status === "WAITING" ? "Waiting Room" : "Game Room"}
            </Text>

            <Text style={styles.heading}>
              {game.status === "WAITING"
                ? "Prepare for battle"
                : "Match in progress"}
            </Text>
          </View>

          <View
            style={[
              styles.connectionBadge,

              isRealtimeConnected
                ? styles.connectedBadge
                : styles.disconnectedBadge,
            ]}
          >
            <View
              style={[
                styles.connectionDot,

                isRealtimeConnected
                  ? styles.connectedDot
                  : styles.disconnectedDot,
              ]}
            />

            <Text style={styles.connectionText}>
              {isRealtimeConnected ? "Live" : "Offline"}
            </Text>
          </View>
        </View>

        {realtimeError ? (
          <View style={styles.warningCard}>
            <Ionicons
              name="cloud-offline-outline"
              size={21}
              color={COLORS.primary}
            />

            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>
                Realtime connection unavailable
              </Text>

              <Text style={styles.warningMessage}>{realtimeError}</Text>

              <Pressable
                onPress={() => {
                  void handleRefresh();
                }}
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>Retry Connection</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={styles.roomCard}>
          <Text style={styles.roomLabel}>ROOM CODE</Text>

          <Text style={styles.roomCode}>{game.roomCode}</Text>

          <Text style={styles.roomDescription}>
            Share this code with the players you want to invite.
          </Text>

          <Pressable
            onPress={() => {
              void handleShareRoom();
            }}
            style={({ pressed }) => [
              styles.shareButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="share-social-outline"
              size={19}
              color={COLORS.primary}
            />

            <Text style={styles.shareButtonText}>Share Room Code</Text>
          </Pressable>
        </View>

        <View style={styles.detailsRow}>
          <GameDetail
            icon="people-outline"
            label="Players"
            value={`${game.players.length}/` + `${requiredPlayerCount}`}
          />

          <GameDetail
            icon="game-controller-outline"
            label="Mode"
            value={game.mode === "TWO_PLAYER" ? "2 Player" : "4 Player"}
          />

          <GameDetail
            icon={
              game.visibility === "PRIVATE"
                ? "lock-closed-outline"
                : "globe-outline"
            }
            label="Access"
            value={game.visibility === "PRIVATE" ? "Private" : "Public"}
          />
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeadingContent}>
            <Text style={styles.sectionTitle}>Players</Text>

            <Text style={styles.sectionSubtitle}>
              Every player must be ready before the host can start.
            </Text>
          </View>

          <Text style={styles.playerCount}>
            {game.players.length}/{requiredPlayerCount}
          </Text>
        </View>

        <View style={styles.playersList}>
          {playerSlots.map((player, index) => (
            <View
              key={player?.user.id ?? `empty-${index}`}
              style={index > 0 ? styles.playerSpacing : undefined}
            >
              <PlayerSlot
                player={player}
                index={index}
                isHost={player?.user.id === game.host.id}
                isCurrentUser={player?.user.id === currentUserId}
              />
            </View>
          ))}
        </View>

        {currentPlayer && game.status === "WAITING" ? (
          <Pressable
            disabled={isUpdatingReady || !isRealtimeConnected}
            onPress={() => {
              void handleReadyToggle();
            }}
            style={({ pressed }) => [
              styles.readyButton,

              currentPlayer.status === "READY"
                ? styles.notReadyButton
                : styles.readyActiveButton,

              pressed && styles.pressed,

              (isUpdatingReady || !isRealtimeConnected) && styles.disabled,
            ]}
          >
            {isUpdatingReady ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <>
                <Ionicons
                  name={
                    currentPlayer.status === "READY"
                      ? "close-circle-outline"
                      : "checkmark-circle-outline"
                  }
                  size={21}
                  color={COLORS.white}
                />

                <Text style={styles.readyButtonText}>
                  {currentPlayer.status === "READY"
                    ? "Not Ready"
                    : "I Am Ready"}
                </Text>
              </>
            )}
          </Pressable>
        ) : null}

        {game.status === "WAITING" ? (
          <Pressable
            disabled={isRoomFull}
            onPress={() => {
              setIsInviteModalVisible(true);
            }}
            style={({ pressed }) => [
              styles.inviteFriendButton,

              pressed && !isRoomFull && styles.pressedButton,

              isRoomFull && styles.disabledButton,
            ]}
          >
            <View style={styles.inviteFriendIcon}>
              <Ionicons
                name="person-add-outline"
                size={20}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.inviteFriendContent}>
              <Text style={styles.inviteFriendTitle}>Invite Friend</Text>

              <Text style={styles.inviteFriendSubtitle}>
                {isRoomFull
                  ? "This room is already full"
                  : "Send a realtime game invitation"}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={19}
              color={isRoomFull ? COLORS.textMuted : COLORS.primary}
            />
          </Pressable>
        ) : null}

        {currentUserIsHost && game.status === "WAITING" ? (
          <Pressable
            disabled={!userCanStartGame || isStarting || !isRealtimeConnected}
            onPress={() => {
              void handleStartGame();
            }}
            style={({ pressed }) => [
              styles.startButton,
              pressed && styles.pressed,

              (!userCanStartGame || isStarting || !isRealtimeConnected) &&
                styles.disabled,
            ]}
          >
            {isStarting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <>
                <Ionicons name="play" size={19} color={COLORS.white} />

                <Text style={styles.startButtonText}>Start Game</Text>
              </>
            )}
          </Pressable>
        ) : null}

        {currentUserIsHost && !userCanStartGame && game.status === "WAITING" ? (
          <Text style={styles.startHelper}>
            The room must be full and every player must be ready.
          </Text>
        ) : null}

        <Pressable
          disabled={isLeaving}
          onPress={confirmLeaveGame}
          style={({ pressed }) => [
            styles.leaveButton,

            pressed && !isLeaving && styles.pressedButton,

            isLeaving && styles.disabledButton,
          ]}
        >
          {isLeaving ? (
            <ActivityIndicator size="small" color="#C93C37" />
          ) : (
            <>
              <Ionicons
                name={
                  game.host.id === currentUserId && game.status === "WAITING"
                    ? "close-circle-outline"
                    : "exit-outline"
                }
                size={19}
                color="#C93C37"
              />

              <Text style={styles.leaveButtonText}>
                {game.host.id === currentUserId && game.status === "WAITING"
                  ? "Cancel Room"
                  : "Leave Match"}
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>

      <InviteFriendsModal
        visible={isInviteModalVisible}
        roomCode={game.roomCode}
        currentUserId={currentUserId}
        joinedPlayerIds={joinedPlayerIds}
        isRoomFull={isRoomFull}
        onClose={() => {
          setIsInviteModalVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

interface PlayerSlotProps {
  player: GamePlayer | null;
  index: number;
  isHost: boolean;
  isCurrentUser: boolean;
}

function PlayerSlot({ player, index, isHost, isCurrentUser }: PlayerSlotProps) {
  if (!player) {
    return (
      <View style={styles.emptyPlayerSlot}>
        <View style={styles.emptyAvatar}>
          <Ionicons
            name="person-add-outline"
            size={22}
            color={COLORS.textMuted}
          />
        </View>

        <View style={styles.playerInformation}>
          <Text style={styles.emptyPlayerTitle}>Waiting for player</Text>

          <Text style={styles.emptyPlayerSubtitle}>Slot {index + 1}</Text>
        </View>

        <ActivityIndicator size="small" color={COLORS.textMuted} />
      </View>
    );
  }

  const playerColor = PLAYER_COLORS[player.color];

  const isReady = player.status === "READY";

  return (
    <View
      style={[styles.playerSlot, isCurrentUser && styles.currentPlayerSlot]}
    >
      <View
        style={[
          styles.playerAvatar,
          {
            backgroundColor: `${playerColor}20`,
          },
        ]}
      >
        <Text
          style={[
            styles.playerInitial,
            {
              color: playerColor,
            },
          ]}
        >
          {player.user.username.charAt(0).toUpperCase()}
        </Text>

        <View
          style={[
            styles.playerColorDot,
            {
              backgroundColor: playerColor,
            },
          ]}
        />
      </View>

      <View style={styles.playerInformation}>
        <View style={styles.playerNameRow}>
          <Text numberOfLines={1} style={styles.playerName}>
            {player.user.username}
          </Text>

          {isCurrentUser ? <Text style={styles.youLabel}>YOU</Text> : null}

          {isHost ? (
            <View style={styles.hostBadge}>
              <Ionicons name="star" size={10} color={COLORS.primary} />

              <Text style={styles.hostText}>Host</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.playerMeta}>
          {player.color.toLowerCase()} player
        </Text>
      </View>

      <View
        style={[
          styles.readyBadge,

          isReady ? styles.readyBadgeActive : styles.readyBadgeInactive,
        ]}
      >
        <Ionicons
          name={isReady ? "checkmark-circle" : "time-outline"}
          size={14}
          color={isReady ? "#18794E" : COLORS.textMuted}
        />

        <Text
          style={[
            styles.readyBadgeText,

            isReady && styles.readyBadgeTextActive,
          ]}
        >
          {isReady ? "Ready" : "Waiting"}
        </Text>
      </View>
    </View>
  );
}

interface GameDetailProps {
  icon:
    | "people-outline"
    | "game-controller-outline"
    | "lock-closed-outline"
    | "globe-outline";

  label: string;
  value: string;
}

function GameDetail({ icon, label, value }: GameDetailProps) {
  return (
    <View style={styles.detailCard}>
      <Ionicons name={icon} size={19} color={COLORS.primary} />

      <Text style={styles.detailValue}>{value}</Text>

      <Text style={styles.detailLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },

  centerState: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    marginTop: SPACING.md,
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  stateTitle: {
    marginTop: SPACING.md,
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  stateMessage: {
    marginTop: SPACING.sm,
    maxWidth: 280,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  backButton: {
    minHeight: 46,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  backButtonText: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.white,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerContent: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: "900",
    color: COLORS.primary,
    textTransform: "uppercase",
  },

  heading: {
    marginTop: 4,
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  connectionBadge: {
    marginLeft: SPACING.md,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  connectedBadge: {
    backgroundColor: "#E9F9EE",
  },

  disconnectedBadge: {
    backgroundColor: COLORS.surfaceMuted,
  },

  connectionDot: {
    width: 7,
    height: 7,
    marginRight: 6,
    borderRadius: RADIUS.round,
  },

  connectedDot: {
    backgroundColor: "#30A46C",
  },

  disconnectedDot: {
    backgroundColor: COLORS.textMuted,
  },

  connectionText: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
  },

  warningCard: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
  },

  warningContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  warningTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  warningMessage: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },

  retryButton: {
    alignSelf: "flex-start",
    marginTop: SPACING.sm,
  },

  retryButtonText: {
    fontSize: 11,
    fontWeight: "900",
    color: COLORS.primary,
  },

  startedCard: {
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    flexDirection: "row",
    alignItems: "center",
  },

  startedContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  startedTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.white,
  },

  startedMessage: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 16,
    color: "rgba(255,255,255,0.78)",
  },

  roomCard: {
    marginTop: SPACING.xl,
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    ...SHADOWS.small,
  },

  roomLabel: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.textMuted,
    letterSpacing: 1.5,
  },

  roomCode: {
    marginTop: SPACING.sm,
    fontSize: 32,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: 5,
  },

  roomDescription: {
    marginTop: SPACING.sm,
    maxWidth: 320,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    color: COLORS.textSecondary,
  },

  shareButton: {
    minHeight: 44,
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  shareButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.primary,
  },

  detailsRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
  },

  detailCard: {
    flex: 1,
    minHeight: 92,
    marginHorizontal: 3,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  detailValue: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  detailLabel: {
    marginTop: 2,
    fontSize: 9,
    color: COLORS.textMuted,
  },

  sectionHeader: {
    marginTop: SPACING.xxl,
    marginBottom: SPACING.md,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  sectionHeadingContent: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  sectionSubtitle: {
    marginTop: 4,
    maxWidth: 310,
    fontSize: 11,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  inviteFriendButton: {
    minHeight: 68,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  inviteFriendIcon: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  inviteFriendContent: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },

  inviteFriendTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  inviteFriendSubtitle: {
    marginTop: 4,
    fontSize: 9,
    lineHeight: 14,
    color: COLORS.textSecondary,
  },
  playerCount: {
    marginLeft: SPACING.md,
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.primary,
  },

  playersList: {
    width: "100%",
  },

  playerSpacing: {
    marginTop: SPACING.md,
  },

  playerSlot: {
    minHeight: 76,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  currentPlayerSlot: {
    borderColor: COLORS.primary,
  },

  emptyPlayerSlot: {
    minHeight: 76,
    padding: SPACING.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  playerAvatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyAvatar: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  playerInitial: {
    fontSize: 18,
    fontWeight: "900",
  },

  playerColorDot: {
    position: "absolute",
    right: 1,
    bottom: 1,
    width: 13,
    height: 13,
    borderWidth: 2,
    borderColor: COLORS.surface,
    borderRadius: RADIUS.round,
  },

  playerInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  playerNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  playerName: {
    maxWidth: 130,
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  playerMeta: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: "capitalize",
  },

  emptyPlayerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textSecondary,
  },

  emptyPlayerSubtitle: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.textMuted,
  },

  youLabel: {
    marginLeft: 6,
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.primary,
  },

  hostBadge: {
    marginLeft: 7,
    paddingHorizontal: 7,
    paddingVertical: 3,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  hostText: {
    marginLeft: 3,
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.primary,
  },

  readyBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  readyBadgeActive: {
    backgroundColor: "#E9F9EE",
  },

  readyBadgeInactive: {
    backgroundColor: COLORS.surfaceMuted,
  },

  readyBadgeText: {
    marginLeft: 4,
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.textMuted,
  },

  readyBadgeTextActive: {
    color: "#18794E",
  },

  readyButton: {
    minHeight: 52,
    marginTop: SPACING.xl,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  readyActiveButton: {
    backgroundColor: COLORS.primary,
  },

  notReadyButton: {
    backgroundColor: "#59636E",
  },

  readyButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.white,
  },

  startButton: {
    minHeight: 54,
    marginTop: SPACING.md,
    backgroundColor: "#18794E",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.small,
  },

  startButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.white,
  },

  startHelper: {
    marginTop: SPACING.sm,
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    color: COLORS.textMuted,
  },

  leaveButton: {
    minHeight: 50,
    marginTop: SPACING.xl,
    backgroundColor: "#FFF1F0",
    borderWidth: 1,
    borderColor: "#F5C4C1",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  leaveButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 12,
    fontWeight: "900",
    color: "#C93C37",
  },

  pressed: {
    opacity: 0.76,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  disabled: {
    opacity: 0.48,
  },
  pressedButton: {
    opacity: 0.76,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  disabledButton: {
    opacity: 0.5,
  },

  headerBackButton: {
    minHeight: 38,
    paddingRight: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
  },

  headerBackText: {
    marginLeft: 2,
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  headerBackTextDisabled: {
    color: COLORS.textMuted,
  },
});
