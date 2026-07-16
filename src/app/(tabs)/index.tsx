import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { GameModeCard } from "@/components/GameModeCard";
import { OnlinePlayerCard } from "@/components/OnlinePlayerCard";
import { StatCard } from "@/components/StatCard";
import { BackendStatusCard } from "@/components/feedback/BackendStatusCard";

import { CURRENT_PLAYER, DASHBOARD_STATS } from "@/data/dashboard";

import { GAME_MODES } from "@/data/gameModes";
import { MOCK_PLAYERS } from "@/data/mockPlayers";

import { COLORS, LAYOUT, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { GameMode } from "@/types/game-mode";

import { useAuth } from "@/features/auth/AuthContext";

export default function HomeScreen() {
  const { width } = useWindowDimensions();

  const { user, signOut } = useAuth();

  const displayName = user?.fullName || user?.username || CURRENT_PLAYER.name;

  const [invitedPlayerIds, setInvitedPlayerIds] = useState<string[]>([]);

  const horizontalPadding = width < 380 ? SPACING.lg : SPACING.xl;

  const contentWidth = Math.min(width, LAYOUT.maxContentWidth);

  const gameModeColumns = width >= 900 ? 4 : width >= 600 ? 3 : 2;

  const gridGap = SPACING.md;

  const availableGridWidth = contentWidth - horizontalPadding * 2;

  const gameModeCardWidth =
    (availableGridWidth - gridGap * (gameModeColumns - 1)) / gameModeColumns;

  const playerCardWidth = width >= 600 ? 168 : Math.min(156, width * 0.41);

  const onlinePlayers = useMemo(
    () => MOCK_PLAYERS.filter((player) => player.isOnline),
    [],
  );

  function handleGameModePress(mode: GameMode): void {
    if (mode.disabled) {
      return;
    }

    Alert.alert(
      mode.title,
      `${mode.subtitle}. Navigation hum aglay lesson mein add karenge.`,
    );
  }

  function handleInvite(playerId: string): void {
    setInvitedPlayerIds((currentIds) => {
      const isAlreadyInvited = currentIds.includes(playerId);

      if (isAlreadyInvited) {
        return currentIds.filter((id) => id !== playerId);
      }

      return [...currentIds, playerId];
    });
  }

  function handleLogout(): void {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Sign out",
        style: "destructive",

        onPress: () => {
          void signOut();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[
            styles.content,
            {
              maxWidth: LAYOUT.maxContentWidth,
              paddingHorizontal: horizontalPadding,
            },
          ]}
        >
          <View style={styles.topNavigation}>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>

              <Text style={styles.playerName}>{displayName} 👋</Text>
              <Text style={styles.greeting}>{user?.email}</Text>
            </View>

            <View style={styles.topActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open notifications"
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.actionPressed,
                ]}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={COLORS.textPrimary}
                />

                <View style={styles.notificationDot} />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sign out"
                onPress={handleLogout}
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.actionPressed,
                ]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={22}
                  color={COLORS.danger}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open profile"
                style={({ pressed }) => [
                  styles.profileButton,
                  pressed && styles.actionPressed,
                ]}
              >
                <LinearGradient
                  colors={["#5B4BFF", "#8C7FFF"]}
                  style={styles.profileAvatar}
                >
                  <Text style={styles.profileInitial}>
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          <LinearGradient
            colors={["#5746F5", "#3623C8"]}
            start={{
              x: 0,
              y: 0,
            }}
            end={{
              x: 1,
              y: 1,
            }}
            style={styles.heroCard}
          >
            <View style={styles.heroDecorationOne} />
            <View style={styles.heroDecorationTwo} />

            <View style={styles.heroTop}>
              <View style={styles.rankBadge}>
                <Ionicons name="shield-checkmark" size={16} color="#FFF2B5" />

                <Text style={styles.rankText}>{CURRENT_PLAYER.rank}</Text>
              </View>

              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>
                  LVL {CURRENT_PLAYER.level}
                </Text>
              </View>
            </View>

            <View style={styles.heroMain}>
              <View>
                <Text style={styles.coinLabel}>Available balance</Text>

                <View style={styles.coinRow}>
                  <View style={styles.coinIcon}>
                    <Ionicons name="cash" size={20} color="#A66B00" />
                  </View>

                  <Text style={styles.coinValue}>
                    {CURRENT_PLAYER.coins.toLocaleString()}
                  </Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add more coins"
                style={({ pressed }) => [
                  styles.addCoinButton,
                  pressed && styles.heroButtonPressed,
                ]}
              >
                <Ionicons name="add" size={20} color={COLORS.primary} />

                <Text style={styles.addCoinText}>Add coins</Text>
              </Pressable>
            </View>
            {__DEV__ ? <BackendStatusCard /> : null}

            <View style={styles.progressHeader}>
              <Text style={styles.progressText}>Progress to next level</Text>

              <Text style={styles.progressPercentage}>68%</Text>
            </View>

            <View style={styles.progressTrack}>
              <View style={styles.progressValue} />
            </View>
          </LinearGradient>

          <View style={styles.statsRow}>
            {DASHBOARD_STATS.map((stat) => (
              <StatCard key={stat.id} stat={stat} />
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Choose game mode</Text>

              <Text style={styles.sectionSubtitle}>Start a new Ludo match</Text>
            </View>
          </View>

          <View
            style={[
              styles.gameModeGrid,
              {
                gap: gridGap,
              },
            ]}
          >
            {GAME_MODES.map((mode) => (
              <GameModeCard
                key={mode.id}
                mode={mode}
                width={gameModeCardWidth}
                onPress={handleGameModePress}
              />
            ))}
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <View style={styles.onlineTitleRow}>
                <Text style={styles.sectionTitle}>Online players</Text>

                <View style={styles.onlineCount}>
                  <View style={styles.onlineCountDot} />

                  <Text style={styles.onlineCountText}>
                    {onlinePlayers.length} online
                  </Text>
                </View>
              </View>

              <Text style={styles.sectionSubtitle}>
                Invite someone for a private match
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View all players"
              style={({ pressed }) => [
                styles.viewAllButton,
                pressed && styles.actionPressed,
              ]}
            >
              <Text style={styles.viewAllText}>View all</Text>

              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.primary}
              />
            </Pressable>
          </View>

          <FlatList
            horizontal
            data={onlinePlayers}
            keyExtractor={(player) => player.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.playersList}
            ItemSeparatorComponent={() => (
              <View
                style={{
                  width: SPACING.md,
                }}
              />
            )}
            renderItem={({ item }) => (
              <OnlinePlayerCard
                player={item}
                width={playerCardWidth}
                isInvited={invitedPlayerIds.includes(item.id)}
                onInvite={handleInvite}
              />
            )}
          />

          <View style={styles.bottomSpacing} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
  },

  content: {
    width: "100%",
    paddingTop: SPACING.md,
  },

  topNavigation: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  greeting: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },

  playerName: {
    marginTop: 2,
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },

  iconButton: {
    width: LAYOUT.minimumTouchSize,
    height: LAYOUT.minimumTouchSize,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.small,
  },

  notificationDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.danger,
    borderWidth: 1,
    borderColor: COLORS.surface,
  },

  profileButton: {
    width: LAYOUT.minimumTouchSize,
    height: LAYOUT.minimumTouchSize,
    borderRadius: RADIUS.round,
  },

  profileAvatar: {
    flex: 1,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  profileInitial: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.white,
  },

  actionPressed: {
    opacity: 0.65,
  },

  heroCard: {
    minHeight: 230,
    marginTop: SPACING.xl,
    padding: SPACING.xxl,
    borderRadius: RADIUS.xxl,
    overflow: "hidden",
    ...SHADOWS.card,
  },

  heroDecorationOne: {
    position: "absolute",
    top: -70,
    right: -45,
    width: 190,
    height: 190,
    borderRadius: RADIUS.round,
    backgroundColor: "rgba(255,255,255,0.09)",
  },

  heroDecorationTwo: {
    position: "absolute",
    right: 80,
    bottom: -95,
    width: 180,
    height: 180,
    borderRadius: RADIUS.round,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  rankBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  rankText: {
    marginLeft: SPACING.xs,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.white,
  },

  levelBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: RADIUS.round,
  },

  levelBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: COLORS.white,
  },

  heroMain: {
    marginTop: SPACING.xxl,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },

  coinLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.72)",
  },

  coinRow: {
    marginTop: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
  },

  coinIcon: {
    width: 34,
    height: 34,
    backgroundColor: "#FFD766",
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  coinValue: {
    marginLeft: SPACING.sm,
    fontSize: 31,
    fontWeight: "900",
    color: COLORS.white,
  },

  addCoinButton: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  addCoinText: {
    marginLeft: SPACING.xs,
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  heroButtonPressed: {
    opacity: 0.8,
    transform: [
      {
        scale: 0.98,
      },
    ],
  },

  progressHeader: {
    marginTop: SPACING.xl,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  progressText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.72)",
  },

  progressPercentage: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.white,
  },

  progressTrack: {
    height: 7,
    marginTop: SPACING.sm,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: RADIUS.round,
    overflow: "hidden",
  },

  progressValue: {
    width: "68%",
    height: "100%",
    backgroundColor: "#FFD766",
    borderRadius: RADIUS.round,
  },

  statsRow: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    gap: SPACING.sm,
  },

  sectionHeader: {
    marginTop: SPACING.xxxl,
    marginBottom: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  sectionSubtitle: {
    marginTop: SPACING.xs,
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  gameModeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  onlineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  onlineCount: {
    marginLeft: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    backgroundColor: "#E4F8EF",
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  onlineCountDot: {
    width: 6,
    height: 6,
    borderRadius: RADIUS.round,
    backgroundColor: COLORS.success,
  },

  onlineCountText: {
    marginLeft: SPACING.xs,
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.success,
  },

  viewAllButton: {
    minHeight: 40,
    paddingHorizontal: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
  },

  viewAllText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  playersList: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: 2,
  },

  bottomSpacing: {
    height: SPACING.xxxl,
  },
});
