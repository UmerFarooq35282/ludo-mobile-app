import { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from "react-native";

import type { GameRoom, GameToken, PlayerColor } from "@/types/game";

interface BoardCoordinate {
  row: number;
  column: number;
}

interface LudoBoardProps {
  game: GameRoom;
  currentUserId: string;
  movableTokenIds: number[];
  isMovingToken?: boolean;
  onTokenPress: (tokenId: number) => void;
}

interface TokenPlacement {
  key: string;
  token: GameToken;
  color: PlayerColor;
  playerId: string;
  coordinate: BoardCoordinate;
  isMovable: boolean;
}

interface ColorMeta {
  solid: string;
  dark: string;
  soft: string;
  label: string;
}

const GRID_SIZE = 15;

const COLOR_META: Record<PlayerColor, ColorMeta> = {
  RED: {
    solid: "#E5484D",
    dark: "#B9252C",
    soft: "#FCE7E8",
    label: "Red",
  },

  GREEN: {
    solid: "#29A765",
    dark: "#147843",
    soft: "#E3F6EB",
    label: "Green",
  },

  YELLOW: {
    solid: "#F5B700",
    dark: "#B47C00",
    soft: "#FFF4CE",
    label: "Yellow",
  },

  BLUE: {
    solid: "#3D6AF2",
    dark: "#2448B9",
    soft: "#E5ECFF",
    label: "Blue",
  },
};

/*
 * Standard clockwise 52-cell Ludo track.
 */
const TRACK_COORDINATES: BoardCoordinate[] = [
  { row: 6, column: 1 },
  { row: 6, column: 2 },
  { row: 6, column: 3 },
  { row: 6, column: 4 },
  { row: 6, column: 5 },

  { row: 5, column: 6 },
  { row: 4, column: 6 },
  { row: 3, column: 6 },
  { row: 2, column: 6 },
  { row: 1, column: 6 },
  { row: 0, column: 6 },

  { row: 0, column: 7 },

  { row: 0, column: 8 },
  { row: 1, column: 8 },
  { row: 2, column: 8 },
  { row: 3, column: 8 },
  { row: 4, column: 8 },
  { row: 5, column: 8 },

  { row: 6, column: 9 },
  { row: 6, column: 10 },
  { row: 6, column: 11 },
  { row: 6, column: 12 },
  { row: 6, column: 13 },
  { row: 6, column: 14 },

  { row: 7, column: 14 },

  { row: 8, column: 14 },
  { row: 8, column: 13 },
  { row: 8, column: 12 },
  { row: 8, column: 11 },
  { row: 8, column: 10 },
  { row: 8, column: 9 },

  { row: 9, column: 8 },
  { row: 10, column: 8 },
  { row: 11, column: 8 },
  { row: 12, column: 8 },
  { row: 13, column: 8 },
  { row: 14, column: 8 },

  { row: 14, column: 7 },

  { row: 14, column: 6 },
  { row: 13, column: 6 },
  { row: 12, column: 6 },
  { row: 11, column: 6 },
  { row: 10, column: 6 },
  { row: 9, column: 6 },

  { row: 8, column: 5 },
  { row: 8, column: 4 },
  { row: 8, column: 3 },
  { row: 8, column: 2 },
  { row: 8, column: 1 },
  { row: 8, column: 0 },

  { row: 7, column: 0 },
  { row: 6, column: 0 },
];

const COLOR_START_OFFSET: Record<PlayerColor, number> = {
  RED: 0,
  GREEN: 13,
  YELLOW: 26,
  BLUE: 39,
};

const START_CELL_COLOR: Partial<Record<number, PlayerColor>> = {
  0: "RED",
  13: "GREEN",
  26: "YELLOW",
  39: "BLUE",
};

const SAFE_TRACK_INDEXES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

/*
 * progress 52–56 ke liye five home-lane cells.
 * progress 57 final home position hai.
 */
const HOME_LANES: Record<PlayerColor, BoardCoordinate[]> = {
  RED: [
    { row: 7, column: 1 },
    { row: 7, column: 2 },
    { row: 7, column: 3 },
    { row: 7, column: 4 },
    { row: 7, column: 5 },
  ],

  GREEN: [
    { row: 1, column: 7 },
    { row: 2, column: 7 },
    { row: 3, column: 7 },
    { row: 4, column: 7 },
    { row: 5, column: 7 },
  ],

  YELLOW: [
    { row: 7, column: 13 },
    { row: 7, column: 12 },
    { row: 7, column: 11 },
    { row: 7, column: 10 },
    { row: 7, column: 9 },
  ],

  BLUE: [
    { row: 13, column: 7 },
    { row: 12, column: 7 },
    { row: 11, column: 7 },
    { row: 10, column: 7 },
    { row: 9, column: 7 },
  ],
};

const BASE_COORDINATES: Record<PlayerColor, BoardCoordinate[]> = {
  RED: [
    { row: 1.35, column: 1.35 },
    { row: 1.35, column: 3.75 },
    { row: 3.75, column: 1.35 },
    { row: 3.75, column: 3.75 },
  ],

  GREEN: [
    { row: 1.35, column: 10.35 },
    { row: 1.35, column: 12.75 },
    { row: 3.75, column: 10.35 },
    { row: 3.75, column: 12.75 },
  ],

  YELLOW: [
    { row: 10.35, column: 10.35 },
    { row: 10.35, column: 12.75 },
    { row: 12.75, column: 10.35 },
    { row: 12.75, column: 12.75 },
  ],

  BLUE: [
    { row: 10.35, column: 1.35 },
    { row: 10.35, column: 3.75 },
    { row: 12.75, column: 1.35 },
    { row: 12.75, column: 3.75 },
  ],
};

const FINISH_COORDINATES: Record<PlayerColor, BoardCoordinate> = {
  RED: {
    row: 7,
    column: 6.25,
  },

  GREEN: {
    row: 6.25,
    column: 7,
  },

  YELLOW: {
    row: 7,
    column: 7.75,
  },

  BLUE: {
    row: 7.75,
    column: 7,
  },
};

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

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

function getTokenSlotIndex(tokenId: number): number {
  if (tokenId >= 1 && tokenId <= 4) {
    return tokenId - 1;
  }

  return Math.max(0, Math.min(3, tokenId));
}

function getTokenLabel(tokenId: number): string {
  if (tokenId >= 1 && tokenId <= 4) {
    return String(tokenId);
  }

  return String(tokenId + 1);
}

function getTokenCoordinate(
  color: PlayerColor,
  token: GameToken,
): BoardCoordinate {
  const baseIndex = getTokenSlotIndex(token.tokenId);

  if (token.state === "BASE" || token.progress < 0) {
    return BASE_COORDINATES[color][baseIndex];
  }

  if (token.state === "HOME" || token.progress >= 57) {
    return FINISH_COORDINATES[color];
  }

  if (token.progress >= 52) {
    const laneIndex = Math.min(
      token.progress - 52,
      HOME_LANES[color].length - 1,
    );

    return HOME_LANES[color][laneIndex];
  }

  const trackIndex =
    (COLOR_START_OFFSET[color] + token.progress) % TRACK_COORDINATES.length;

  return TRACK_COORDINATES[trackIndex];
}

function getStackOffset(
  index: number,
  count: number,
  cellSize: number,
): {
  x: number;
  y: number;
} {
  if (count <= 1) {
    return {
      x: 0,
      y: 0,
    };
  }

  const distance = cellSize * 0.17;

  const offsets = [
    {
      x: -distance,
      y: -distance,
    },
    {
      x: distance,
      y: -distance,
    },
    {
      x: -distance,
      y: distance,
    },
    {
      x: distance,
      y: distance,
    },
  ];

  return offsets[index % offsets.length];
}

function BaseZone({ color, style }: { color: PlayerColor; style: ViewStyle }) {
  const meta = COLOR_META[color];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.baseZone,
        {
          backgroundColor: meta.soft,
          borderColor: meta.solid,
        },
        style,
      ]}
    >
      <View style={styles.baseInner}>
        {Array.from({
          length: 4,
        }).map((_, index) => (
          <View
            key={index}
            style={[
              styles.baseSpot,

              index === 0 && {
                left: "12%",
                top: "12%",
              },

              index === 1 && {
                right: "12%",
                top: "12%",
              },

              index === 2 && {
                left: "12%",
                bottom: "12%",
              },

              index === 3 && {
                right: "12%",
                bottom: "12%",
              },

              {
                borderColor: meta.solid,
                backgroundColor: meta.soft,
              },
            ]}
          />
        ))}

        <Text
          style={[
            styles.baseLabel,
            {
              color: meta.dark,
            },
          ]}
        >
          {meta.label.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

export function LudoBoard({
  game,
  currentUserId,
  movableTokenIds,
  isMovingToken = false,
  onTokenPress,
}: LudoBoardProps) {
  const [boardSize, setBoardSize] = useState(0);

  useEffect(() => {
    LayoutAnimation.configureNext({
      duration: 260,

      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },

      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
      },

      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });
  }, [game.updatedAt, game.currentTurnUser]);

  const placements = useMemo<TokenPlacement[]>(() => {
    return game.players.flatMap((player) => {
      const playerId = getUserId(player.user);

      return player.tokens.map((token) => ({
        key: `${playerId}-${token.tokenId}`,

        token,

        color: player.color,

        playerId,

        coordinate: getTokenCoordinate(player.color, token),

        isMovable:
          playerId === currentUserId && movableTokenIds.includes(token.tokenId),
      }));
    });
  }, [currentUserId, game.players, movableTokenIds]);

  const groupedPlacements = useMemo(() => {
    const groups = new Map<string, TokenPlacement[]>();

    placements.forEach((placement) => {
      const coordinateKey = `${placement.coordinate.row.toFixed(
        2,
      )}:${placement.coordinate.column.toFixed(2)}`;

      const group = groups.get(coordinateKey) ?? [];

      group.push(placement);
      groups.set(coordinateKey, group);
    });

    return groups;
  }, [placements]);

  function handleBoardLayout(event: LayoutChangeEvent): void {
    setBoardSize(event.nativeEvent.layout.width);
  }

  const cellSize = boardSize / GRID_SIZE;

  return (
    <View style={styles.boardShell}>
      <View onLayout={handleBoardLayout} style={styles.board}>
        {boardSize > 0 ? (
          <>
            <BaseZone
              color="RED"
              style={{
                left: 0,
                top: 0,
                width: cellSize * 6,
                height: cellSize * 6,
              }}
            />

            <BaseZone
              color="GREEN"
              style={{
                right: 0,
                top: 0,
                width: cellSize * 6,
                height: cellSize * 6,
              }}
            />

            <BaseZone
              color="BLUE"
              style={{
                left: 0,
                bottom: 0,
                width: cellSize * 6,
                height: cellSize * 6,
              }}
            />

            <BaseZone
              color="YELLOW"
              style={{
                right: 0,
                bottom: 0,
                width: cellSize * 6,
                height: cellSize * 6,
              }}
            />

            {TRACK_COORDINATES.map((coordinate, index) => {
              const startColor = START_CELL_COLOR[index];

              const isSafe = SAFE_TRACK_INDEXES.has(index);

              return (
                <View
                  key={`track-${index}`}
                  style={[
                    styles.trackCell,

                    {
                      left: coordinate.column * cellSize,

                      top: coordinate.row * cellSize,

                      width: cellSize + 0.4,

                      height: cellSize + 0.4,

                      backgroundColor: startColor
                        ? COLOR_META[startColor].solid
                        : "#FFFFFF",
                    },
                  ]}
                >
                  {isSafe && !startColor ? (
                    <Text style={styles.safeMarker}>★</Text>
                  ) : null}

                  {startColor ? <View style={styles.startMarker} /> : null}
                </View>
              );
            })}

            {(Object.keys(HOME_LANES) as PlayerColor[]).flatMap((color) =>
              HOME_LANES[color].map((coordinate, index) => (
                <View
                  key={`${color}-lane-${index}`}
                  style={[
                    styles.trackCell,
                    {
                      left: coordinate.column * cellSize,

                      top: coordinate.row * cellSize,

                      width: cellSize + 0.4,

                      height: cellSize + 0.4,

                      backgroundColor: COLOR_META[color].soft,

                      borderColor: COLOR_META[color].solid,
                    },
                  ]}
                />
              )),
            )}

            <View
              pointerEvents="none"
              style={[
                styles.finishArea,
                {
                  left: cellSize * 6,
                  top: cellSize * 6,
                  width: cellSize * 3,
                  height: cellSize * 3,
                },
              ]}
            >
              <View
                style={[
                  styles.finishTriangle,
                  {
                    left: 0,
                    top: 0,

                    borderTopWidth: cellSize * 1.5,

                    borderLeftWidth: cellSize * 1.5,

                    borderRightWidth: cellSize * 1.5,

                    borderTopColor: COLOR_META.GREEN.solid,

                    borderLeftColor: "transparent",

                    borderRightColor: "transparent",
                  },
                ]}
              />

              <View
                style={[
                  styles.finishTriangle,
                  {
                    left: 0,
                    bottom: 0,

                    borderBottomWidth: cellSize * 1.5,

                    borderLeftWidth: cellSize * 1.5,

                    borderRightWidth: cellSize * 1.5,

                    borderBottomColor: COLOR_META.BLUE.solid,

                    borderLeftColor: "transparent",

                    borderRightColor: "transparent",
                  },
                ]}
              />

              <View
                style={[
                  styles.finishTriangle,
                  {
                    left: 0,
                    top: 0,

                    borderLeftWidth: cellSize * 1.5,

                    borderTopWidth: cellSize * 1.5,

                    borderBottomWidth: cellSize * 1.5,

                    borderLeftColor: COLOR_META.RED.solid,

                    borderTopColor: "transparent",

                    borderBottomColor: "transparent",
                  },
                ]}
              />

              <View
                style={[
                  styles.finishTriangle,
                  {
                    right: 0,
                    top: 0,

                    borderRightWidth: cellSize * 1.5,

                    borderTopWidth: cellSize * 1.5,

                    borderBottomWidth: cellSize * 1.5,

                    borderRightColor: COLOR_META.YELLOW.solid,

                    borderTopColor: "transparent",

                    borderBottomColor: "transparent",
                  },
                ]}
              />

              <View
                style={[
                  styles.finishCentre,
                  {
                    width: cellSize * 0.88,

                    height: cellSize * 0.88,

                    borderRadius: cellSize * 0.44,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.finishStar,
                    {
                      fontSize: cellSize * 0.48,
                    },
                  ]}
                >
                  ★
                </Text>
              </View>
            </View>

            {Array.from(groupedPlacements.entries()).flatMap(
              ([coordinateKey, group]) =>
                group.map((placement, stackIndex) => {
                  const meta = COLOR_META[placement.color];

                  const tokenSize =
                    group.length > 1 ? cellSize * 0.57 : cellSize * 0.74;

                  const offset = getStackOffset(
                    stackIndex,
                    group.length,
                    cellSize,
                  );

                  const left =
                    placement.coordinate.column * cellSize +
                    (cellSize - tokenSize) / 2 +
                    offset.x;

                  const top =
                    placement.coordinate.row * cellSize +
                    (cellSize - tokenSize) / 2 +
                    offset.y;

                  return (
                    <Pressable
                      key={`${coordinateKey}-${placement.key}`}
                      disabled={!placement.isMovable || isMovingToken}
                      onPress={() => {
                        onTokenPress(placement.token.tokenId);
                      }}
                      style={({ pressed }) => [
                        styles.token,

                        {
                          left,
                          top,
                          width: tokenSize,
                          height: tokenSize,
                          borderRadius: tokenSize / 2,

                          backgroundColor: meta.solid,

                          borderColor: placement.isMovable
                            ? "#FFFFFF"
                            : meta.dark,

                          transform: [
                            {
                              scale:
                                pressed && placement.isMovable
                                  ? 0.9
                                  : placement.isMovable
                                    ? 1.13
                                    : 1,
                            },
                          ],
                        },

                        placement.isMovable && styles.movableToken,
                      ]}
                    >
                      <View
                        style={[
                          styles.tokenInner,
                          {
                            width: tokenSize * 0.46,

                            height: tokenSize * 0.46,

                            borderRadius: tokenSize * 0.23,
                          },
                        ]}
                      />

                      <Text
                        style={[
                          styles.tokenLabel,
                          {
                            fontSize: tokenSize * 0.31,
                          },
                        ]}
                      >
                        {getTokenLabel(placement.token.tokenId)}
                      </Text>
                    </Pressable>
                  );
                }),
            )}

            {isMovingToken ? (
              <View style={styles.movingOverlay}>
                <ActivityIndicator size="large" color="#5E55E7" />
              </View>
            ) : null}
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boardShell: {
    width: "100%",
    padding: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE1EA",
    borderRadius: 24,

    shadowColor: "#172033",
    shadowOpacity: 0.12,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 7,
    },

    elevation: 7,
  },

  board: {
    width: "100%",
    aspectRatio: 1,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#F9FAFC",
    borderWidth: 1,
    borderColor: "#CBD1DE",
    borderRadius: 18,
  },

  baseZone: {
    position: "absolute",
    padding: "8%",
    borderWidth: 1,
  },

  baseInner: {
    flex: 1,
    position: "relative",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(30,38,60,0.10)",
  },

  baseSpot: {
    position: "absolute",
    width: "30%",
    aspectRatio: 1,
    borderRadius: 100,
    borderWidth: 2,
  },

  baseLabel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: "4%",
    fontSize: 7,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 0.8,
  },

  trackCell: {
    position: "absolute",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#C9CED9",
    alignItems: "center",
    justifyContent: "center",
  },

  safeMarker: {
    fontSize: 8,
    fontWeight: "900",
    color: "#7E8799",
  },

  startMarker: {
    width: "31%",
    aspectRatio: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 100,
    opacity: 0.9,
  },

  finishArea: {
    position: "absolute",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CBD1DE",
    alignItems: "center",
    justifyContent: "center",
  },

  finishTriangle: {
    position: "absolute",
    width: 0,
    height: 0,
  },

  finishCentre: {
    zIndex: 4,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8DCE5",
    alignItems: "center",
    justifyContent: "center",
  },

  finishStar: {
    color: "#5E55E7",
    fontWeight: "900",
  },

  token: {
    position: "absolute",
    zIndex: 20,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#111827",
    shadowOpacity: 0.28,
    shadowRadius: 3,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 6,
  },

  tokenInner: {
    position: "absolute",
    backgroundColor: "rgba(255,255,255,0.27)",
  },

  tokenLabel: {
    fontWeight: "900",
    color: "#FFFFFF",
  },

  movableToken: {
    zIndex: 30,
    borderWidth: 3,

    shadowColor: "#5E55E7",
    shadowOpacity: 0.55,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 0,
    },

    elevation: 12,
  },

  movingOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    backgroundColor: "rgba(255,255,255,0.48)",
    alignItems: "center",
    justifyContent: "center",
  },
});
