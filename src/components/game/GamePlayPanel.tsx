import Ionicons from "@expo/vector-icons/Ionicons";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AnimatedDice } from "@/components/game/AnimatedDice";

import { LudoBoard } from "@/components/game/LudoBoard";

import { moveTokenSocket, rollDiceSocket } from "@/features/game/game.socket";

import { moveTokenRequest, rollDiceRequest } from "@/services/api/game.service";

import { getSocket } from "@/services/socket/socket-client";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { GamePlayer, GameRoom, PlayerColor } from "@/types/game";

interface GamePlayPanelProps {
  game: GameRoom;
  currentUserId: string;

  onGameChange: (game: GameRoom) => void;

  onLeave: () => void;
}

interface PlayerColorMeta {
  solid: string;
  soft: string;
  dark: string;
}

const PLAYER_COLORS: Record<PlayerColor, PlayerColorMeta> = {
  RED: {
    solid: "#E5484D",
    soft: "#FCE7E8",
    dark: "#B9252C",
  },

  GREEN: {
    solid: "#29A765",
    soft: "#E3F6EB",
    dark: "#147843",
  },

  YELLOW: {
    solid: "#F5B700",
    soft: "#FFF4CE",
    dark: "#A87500",
  },

  BLUE: {
    solid: "#3D6AF2",
    soft: "#E5ECFF",
    dark: "#2448B9",
  },
};

function getUserId(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value !== "object" || value === null) {
    return "";
  }

  const record = value as {
    id?: unknown;
    _id?: unknown;
  };

  if (typeof record.id === "string") {
    return record.id;
  }

  if (typeof record._id === "string") {
    return record._id;
  }

  return "";
}

function getUsername(player: GamePlayer): string {
  return player.user?.username?.trim() || "Player";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null) {
    const record = error as {
      response?: {
        data?: {
          message?: unknown;
        };
      };
      message?: unknown;
    };

    const responseMessage = record.response?.data?.message;

    if (typeof responseMessage === "string") {
      return responseMessage;
    }

    if (typeof record.message === "string") {
      return record.message;
    }
  }

  return "The game action failed.";
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function getHomeTokenCount(player: GamePlayer): number {
  return player.tokens.filter(
    (token) => token.state === "HOME" || token.progress >= 57,
  ).length;
}

function getBaseTokenCount(player: GamePlayer): number {
  return player.tokens.filter(
    (token) => token.state === "BASE" || token.progress < 0,
  ).length;
}

function PlayerCard({
  player,
  currentUserId,
  isActiveTurn,
}: {
  player: GamePlayer;
  currentUserId: string;
  isActiveTurn: boolean;
}) {
  const meta = PLAYER_COLORS[player.color];

  const playerId = getUserId(player.user);

  const isCurrentUser = playerId === currentUserId;

  const homeCount = getHomeTokenCount(player);

  const baseCount = getBaseTokenCount(player);

  return (
    <View
      style={[
        styles.playerCard,

        {
          borderColor: isActiveTurn ? meta.solid : "#E2E5EC",

          backgroundColor: isActiveTurn ? meta.soft : "#FFFFFF",
        },

        isActiveTurn && styles.activePlayerCard,
      ]}
    >
      <View
        style={[
          styles.playerAvatar,
          {
            backgroundColor: meta.solid,
          },
        ]}
      >
        <Text style={styles.playerAvatarText}>
          {getUsername(player).charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.playerInformation}>
        <View style={styles.playerNameRow}>
          <Text numberOfLines={1} style={styles.playerName}>
            {getUsername(player)}
          </Text>

          {isCurrentUser ? (
            <View style={styles.youBadge}>
              <Text style={styles.youBadgeText}>YOU</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.playerStats}>
          <Text style={styles.playerStatText}>Home {homeCount}/4</Text>

          <View style={styles.statSeparator} />

          <Text style={styles.playerStatText}>Base {baseCount}</Text>
        </View>
      </View>

      <View
        style={[
          styles.turnIndicator,
          {
            backgroundColor: isActiveTurn ? meta.solid : "#D9DDE6",
          },
        ]}
      >
        {isActiveTurn ? (
          <Ionicons name="play" size={10} color="#FFFFFF" />
        ) : null}
      </View>
    </View>
  );
}

export function GamePlayPanel({
  game,
  currentUserId,
  onGameChange,
  onLeave,
}: GamePlayPanelProps) {
  const [isRolling, setIsRolling] = useState(false);

  const [isMovingToken, setIsMovingToken] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);

  const [showResult, setShowResult] = useState(game.status === "COMPLETED");

  useEffect(() => {
    if (game.status === "COMPLETED") {
      setShowResult(true);
    }
  }, [game.status]);

  const currentPlayer = useMemo(
    () =>
      game.players.find((player) => getUserId(player.user) === currentUserId) ??
      null,
    [currentUserId, game.players],
  );

  const currentTurnUserId = getUserId(game.currentTurnUser);

  const isMyTurn = currentTurnUserId === currentUserId;

  const activeTurnPlayer = useMemo(
    () =>
      game.players.find(
        (player) => getUserId(player.user) === currentTurnUserId,
      ) ?? null,
    [currentTurnUserId, game.players],
  );

  const winnerUserId = getUserId(game.winner);

  const winnerPlayer = useMemo(
    () =>
      game.players.find((player) => getUserId(player.user) === winnerUserId) ??
      null,
    [game.players, winnerUserId],
  );

  const movableTokenIds = game.dice?.movableTokenIds ?? [];

  const canRoll =
    game.status === "IN_PROGRESS" &&
    isMyTurn &&
    Boolean(game.dice?.canRoll) &&
    !isRolling &&
    !isMovingToken;

  const canMoveToken =
    game.status === "IN_PROGRESS" &&
    isMyTurn &&
    movableTokenIds.length > 0 &&
    !isRolling &&
    !isMovingToken;

  const diceValue = game.dice?.value ?? game.lastRoll?.value ?? null;

  const turnTitle = isMyTurn
    ? "Your turn"
    : activeTurnPlayer
      ? `${getUsername(activeTurnPlayer)}'s turn`
      : "Waiting for turn";

  const turnDescription =
    isMyTurn && game.dice?.canRoll
      ? "Roll the dice to continue."
      : isMyTurn && movableTokenIds.length > 0
        ? "Select a highlighted token."
        : activeTurnPlayer
          ? `Waiting for ${getUsername(activeTurnPlayer)}.`
          : "Synchronising game state.";

  const handleRollDice = useCallback(async (): Promise<void> => {
    if (!canRoll) {
      return;
    }

    try {
      setNotice(null);
      setIsRolling(true);

      const socket = getSocket();

      const request = socket?.connected
        ? rollDiceSocket(game.roomCode)
        : rollDiceRequest(game.roomCode);

      const [updatedGame] = await Promise.all([request, delay(700)]);

      onGameChange(updatedGame);

      if (updatedGame.dice.movableTokenIds.length > 0) {
        setNotice("Select one of the highlighted tokens.");
      } else if (updatedGame.dice.canRoll) {
        setNotice("You received another roll.");
      } else {
        setNotice("No valid token move was available.");
      }
    } catch (error) {
      Alert.alert("Unable to roll dice", getErrorMessage(error));
    } finally {
      setIsRolling(false);
    }
  }, [canRoll, game.roomCode, onGameChange]);

  const handleMoveToken = useCallback(
    async (tokenId: number): Promise<void> => {
      if (!canMoveToken || !movableTokenIds.includes(tokenId)) {
        return;
      }

      try {
        setNotice(null);
        setIsMovingToken(true);

        const socket = getSocket();

        const request = socket?.connected
          ? moveTokenSocket(game.roomCode, tokenId)
          : moveTokenRequest(game.roomCode, tokenId);

        const [updatedGame] = await Promise.all([request, delay(350)]);

        onGameChange(updatedGame);

        const updatedPlayer = updatedGame.players.find(
          (player) => getUserId(player.user) === currentUserId,
        );

        const updatedToken = updatedPlayer?.tokens.find(
          (token) => token.tokenId === tokenId,
        );

        if (updatedToken?.state === "HOME") {
          setNotice("Excellent! Your token reached home.");
        } else {
          setNotice("Token moved successfully.");
        }
      } catch (error) {
        Alert.alert("Unable to move token", getErrorMessage(error));
      } finally {
        setIsMovingToken(false);
      }
    },
    [canMoveToken, currentUserId, game.roomCode, movableTokenIds, onGameChange],
  );

  const didCurrentUserWin = winnerUserId === currentUserId;

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.matchHeader}>
          <View>
            <Text style={styles.roomLabel}>ROOM {game.roomCode}</Text>

            <Text style={styles.matchTitle}>Ludo Match</Text>
          </View>

          <View
            style={[
              styles.matchStatusBadge,

              game.status === "IN_PROGRESS"
                ? styles.liveBadge
                : styles.completedBadge,
            ]}
          >
            <View
              style={[
                styles.statusDot,

                game.status === "IN_PROGRESS"
                  ? styles.liveDot
                  : styles.completedDot,
              ]}
            />

            <Text style={styles.matchStatusText}>
              {game.status === "IN_PROGRESS" ? "LIVE" : "FINISHED"}
            </Text>
          </View>
        </View>

        <View style={styles.turnBanner}>
          <View style={styles.turnIconContainer}>
            <Ionicons
              name={isMyTurn ? "flash" : "hourglass-outline"}
              size={20}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.turnInformation}>
            <Text style={styles.turnTitle}>{turnTitle}</Text>

            <Text style={styles.turnDescription}>{turnDescription}</Text>
          </View>

          {isMyTurn ? (
            <View style={styles.yourTurnBadge}>
              <Text style={styles.yourTurnBadgeText}>YOUR TURN</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.playersGrid}>
          {game.players.map((player) => (
            <PlayerCard
              key={getUserId(player.user)}
              player={player}
              currentUserId={currentUserId}
              isActiveTurn={getUserId(player.user) === currentTurnUserId}
            />
          ))}
        </View>

        <View style={styles.boardSection}>
          <LudoBoard
            game={game}
            currentUserId={currentUserId}
            movableTokenIds={movableTokenIds}
            isMovingToken={isMovingToken}
            onTokenPress={(tokenId) => {
              void handleMoveToken(tokenId);
            }}
          />
        </View>

        {notice ? (
          <View style={styles.noticeCard}>
            <Ionicons
              name="sparkles-outline"
              size={18}
              color={COLORS.primary}
            />

            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        <View style={styles.controlDock}>
          <View style={styles.diceSection}>
            <Text style={styles.lastRollLabel}>
              {isRolling ? "ROLLING" : "DICE"}
            </Text>

            <AnimatedDice value={diceValue} isRolling={isRolling} size={64} />
          </View>

          <View style={styles.controlInformation}>
            <Text style={styles.controlTitle}>
              {isMyTurn
                ? game.dice?.canRoll
                  ? "Roll the dice"
                  : movableTokenIds.length > 0
                    ? "Choose a token"
                    : "Please wait"
                : "Opponent's turn"}
            </Text>

            <Text style={styles.controlDescription}>{turnDescription}</Text>

            <Pressable
              disabled={!canRoll}
              onPress={() => {
                void handleRollDice();
              }}
              style={({ pressed }) => [
                styles.rollButton,

                canRoll && styles.rollButtonActive,

                !canRoll && styles.rollButtonDisabled,

                pressed && canRoll && styles.pressedButton,
              ]}
            >
              {isRolling ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="cube-outline"
                    size={19}
                    color={canRoll ? "#FFFFFF" : "#9B96D8"}
                  />

                  <Text
                    style={[
                      styles.rollButtonText,

                      !canRoll && styles.rollButtonTextDisabled,
                    ]}
                  >
                    Roll Dice
                  </Text>
                </>
              )}
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={onLeave}
          style={({ pressed }) => [
            styles.leaveButton,

            pressed && styles.pressedButton,
          ]}
        >
          <Ionicons
            name={game.status === "COMPLETED" ? "apps-outline" : "exit-outline"}
            size={19}
            color="#C93C37"
          />

          <Text style={styles.leaveButtonText}>
            {game.status === "COMPLETED" ? "Return to Games" : "Leave Match"}
          </Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={showResult && game.status === "COMPLETED"}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => {
          setShowResult(false);
        }}
      >
        <View style={styles.resultOverlay}>
          <View style={styles.resultCard}>
            <View
              style={[
                styles.resultIcon,

                didCurrentUserWin ? styles.winnerIcon : styles.finishedIcon,
              ]}
            >
              <Ionicons
                name={didCurrentUserWin ? "trophy" : "flag-outline"}
                size={34}
                color={didCurrentUserWin ? "#A87500" : COLORS.primary}
              />
            </View>

            <Text style={styles.resultEyebrow}>MATCH COMPLETED</Text>

            <Text style={styles.resultTitle}>
              {didCurrentUserWin
                ? "You won!"
                : winnerPlayer
                  ? `${getUsername(winnerPlayer)} won`
                  : "Game finished"}
            </Text>

            <Text style={styles.resultDescription}>
              {didCurrentUserWin
                ? "Excellent play. You brought your tokens home first."
                : "Good game. You can return to Games and start another match."}
            </Text>

            <Pressable
              onPress={() => {
                setShowResult(false);
                onLeave();
              }}
              style={({ pressed }) => [
                styles.resultButton,

                pressed && styles.pressedButton,
              ]}
            >
              <Ionicons name="apps-outline" size={19} color="#FFFFFF" />

              <Text style={styles.resultButtonText}>Return to Games</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },

  content: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: 34,
  },

  matchHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  roomLabel: {
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: 1.1,
  },

  matchTitle: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  matchStatusBadge: {
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  liveBadge: {
    backgroundColor: "#E7F7ED",
  },

  completedBadge: {
    backgroundColor: COLORS.primaryLight,
  },

  statusDot: {
    width: 7,
    height: 7,
    marginRight: 6,
    borderRadius: RADIUS.round,
  },

  liveDot: {
    backgroundColor: "#29A765",
  },

  completedDot: {
    backgroundColor: COLORS.primary,
  },

  matchStatusText: {
    fontSize: 8,
    fontWeight: "900",
    color: COLORS.textPrimary,
    letterSpacing: 0.7,
  },

  turnBanner: {
    minHeight: 68,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E1E4EC",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  turnIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  turnInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  turnTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  turnDescription: {
    marginTop: 4,
    fontSize: 9,
    lineHeight: 13,
    color: COLORS.textSecondary,
  },

  yourTurnBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.round,
  },

  yourTurnBadgeText: {
    fontSize: 7,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  playersGrid: {
    marginTop: SPACING.md,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  playerCard: {
    width: "48.5%",
    minHeight: 68,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  activePlayerCard: {
    shadowColor: "#111827",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  playerAvatar: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  playerAvatarText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  playerInformation: {
    flex: 1,
    marginLeft: 8,
  },

  playerNameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  playerName: {
    maxWidth: "68%",
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  youBadge: {
    marginLeft: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.round,
  },

  youBadgeText: {
    fontSize: 5,
    fontWeight: "900",
    color: COLORS.primary,
  },

  playerStats: {
    marginTop: 5,
    flexDirection: "row",
    alignItems: "center",
  },

  playerStatText: {
    fontSize: 7,
    color: COLORS.textSecondary,
  },

  statSeparator: {
    width: 3,
    height: 3,
    marginHorizontal: 5,
    backgroundColor: COLORS.textMuted,
    borderRadius: RADIUS.round,
  },

  turnIndicator: {
    width: 20,
    height: 20,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  boardSection: {
    marginTop: 4,
  },

  noticeCard: {
    minHeight: 46,
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: "#D8D3FF",
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
  },

  noticeText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  controlDock: {
    minHeight: 132,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DFE3EB",
    borderRadius: RADIUS.xl,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  diceSection: {
    width: 82,
    alignItems: "center",
  },

  lastRollLabel: {
    marginBottom: 7,
    fontSize: 7,
    fontWeight: "900",
    color: COLORS.textMuted,
    letterSpacing: 0.8,
  },

  controlInformation: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  controlTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  controlDescription: {
    marginTop: 4,
    fontSize: 9,
    lineHeight: 14,
    color: COLORS.textSecondary,
  },

  rollButton: {
    minHeight: 48,
    marginTop: SPACING.md,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  rollButtonActive: {
    backgroundColor: COLORS.primary,
  },

  rollButtonDisabled: {
    backgroundColor: "#E5E2FF",
  },

  rollButtonText: {
    marginLeft: 7,
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  rollButtonTextDisabled: {
    color: "#9B96D8",
  },

  leaveButton: {
    minHeight: 50,
    marginTop: SPACING.md,
    backgroundColor: "#FFF2F1",
    borderWidth: 1,
    borderColor: "#F4C7C3",
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  leaveButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 11,
    fontWeight: "900",
    color: "#C93C37",
  },

  pressedButton: {
    opacity: 0.78,
    transform: [
      {
        scale: 0.99,
      },
    ],
  },

  resultOverlay: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    backgroundColor: "rgba(15,23,42,0.74)",
    alignItems: "center",
    justifyContent: "center",
  },

  resultCard: {
    width: "100%",
    maxWidth: 410,
    padding: SPACING.xxl,
    backgroundColor: "#FFFFFF",
    borderRadius: RADIUS.xl,
    alignItems: "center",
    ...SHADOWS.small,
  },

  resultIcon: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  winnerIcon: {
    backgroundColor: "#FFF4CE",
  },

  finishedIcon: {
    backgroundColor: COLORS.primaryLight,
  },

  resultEyebrow: {
    marginTop: SPACING.lg,
    fontSize: 9,
    fontWeight: "900",
    color: COLORS.primary,
    letterSpacing: 1.2,
  },

  resultTitle: {
    marginTop: SPACING.sm,
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.textPrimary,
    textAlign: "center",
  },

  resultDescription: {
    marginTop: SPACING.sm,
    maxWidth: 290,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
    textAlign: "center",
  },

  resultButton: {
    width: "100%",
    minHeight: 50,
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  resultButtonText: {
    marginLeft: SPACING.sm,
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
});
