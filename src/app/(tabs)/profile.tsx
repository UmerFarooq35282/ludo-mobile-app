import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";

import {
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { AppTextField } from "@/components/forms/AppTextField";
import { AppButton } from "@/components/ui/AppButton";

import {
    isUserStatus,
    USER_STATUS,
    USER_STATUS_OPTIONS,
    type UserStatus,
} from "@/constants/presence-status";

import { useAuth } from "@/features/auth/AuthContext";

import { getApiErrorMessage } from "@/services/api/api-error";

import { COLORS, LAYOUT, RADIUS, SHADOWS, SPACING } from "@/theme";

function getInitials(username: string, fullName?: string): string {
  const source = fullName?.trim() || username.trim();

  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatStatusLabel(status?: string): string {
  if (!status) {
    return "Unknown";
  }

  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function ProfileScreen() {
  const { width } = useWindowDimensions();

  const { user, refreshUser, updateProfile, updatePresenceStatus, signOut } =
    useAuth();

  const [username, setUsername] = useState(user?.username ?? "");

  const [usernameError, setUsernameError] = useState<string | undefined>();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState<UserStatus | null>(null);

  useEffect(() => {
    setUsername(user?.username ?? "");
  }, [user?.username]);

  const horizontalPadding = width < 380 ? SPACING.lg : SPACING.xl;

  const displayName = user?.fullName || user?.username || "Player";

  const currentStatus = isUserStatus(user?.status)
    ? user.status
    : USER_STATUS.OFFLINE;

  async function handleRefresh(): Promise<void> {
    try {
      setIsRefreshing(true);

      await refreshUser();
    } catch (error) {
      Alert.alert("Unable to refresh profile", getApiErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
  }

  function cancelEditing(): void {
    setUsername(user?.username ?? "");
    setUsernameError(undefined);
    setIsEditing(false);
  }

  function validateUsername(): boolean {
    const normalizedUsername = username.trim();

    if (!normalizedUsername) {
      setUsernameError("Username is required.");
      return false;
    }

    if (normalizedUsername.length < 3) {
      setUsernameError("Username must contain at least 3 characters.");

      return false;
    }

    if (normalizedUsername.length > 30) {
      setUsernameError("Username must not exceed 30 characters.");

      return false;
    }

    if (!/^[a-zA-Z0-9_.-]+$/.test(normalizedUsername)) {
      setUsernameError(
        "Use letters, numbers, dots, underscores or hyphens only.",
      );

      return false;
    }

    setUsernameError(undefined);

    return true;
  }

  async function handleSaveProfile(): Promise<void> {
    if (!validateUsername() || isSaving) {
      return;
    }

    try {
      setIsSaving(true);

      await updateProfile({
        username: username.trim(),
      });

      setIsEditing(false);

      Alert.alert(
        "Profile updated",
        "Your account information has been saved.",
      );
    } catch (error) {
      Alert.alert("Unable to update profile", getApiErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(status: UserStatus): Promise<void> {
    if (updatingStatus || status === currentStatus) {
      return;
    }

    try {
      setUpdatingStatus(status);

      await updatePresenceStatus(status);
    } catch (error) {
      Alert.alert("Unable to update status", getApiErrorMessage(error));
    } finally {
      setUpdatingStatus(null);
    }
  }

  function handleSignOut(): void {
    Alert.alert(
      "Sign out",
      "Are you sure you want to sign out of Ludo Arena?",
      [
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
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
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
          <View style={styles.topHeader}>
            <View>
              <Text style={styles.pageEyebrow}>Account</Text>

              <Text style={styles.pageTitle}>My Profile</Text>
            </View>

            {!isEditing ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                onPress={() => setIsEditing(true)}
                style={({ pressed }) => [
                  styles.editButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name="create-outline"
                  size={18}
                  color={COLORS.primary}
                />

                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          <LinearGradient
            colors={["#5746F5", "#3623C8"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileHero}
          >
            <View style={styles.heroCircleOne} />
            <View style={styles.heroCircleTwo} />

            <View style={styles.avatarBorder}>
              <LinearGradient
                colors={["#FFB84D", "#FF7A45"]}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {getInitials(user?.username ?? "Player", user?.fullName)}
                </Text>
              </LinearGradient>
            </View>

            <Text style={styles.displayName}>{displayName}</Text>

            <Text style={styles.usernameText}>
              @{user?.username ?? "unknown"}
            </Text>

            <View style={styles.heroBadges}>
              <View style={styles.heroBadge}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={15}
                  color={COLORS.white}
                />

                <Text style={styles.heroBadgeText}>
                  {formatStatusLabel(user?.accountStatus)}
                </Text>
              </View>

              <View style={styles.heroBadge}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        currentStatus === USER_STATUS.ONLINE
                          ? "#63E6A7"
                          : currentStatus === USER_STATUS.AWAY
                            ? "#FFD766"
                            : "#C2C7D0",
                    },
                  ]}
                />

                <Text style={styles.heroBadgeText}>
                  {formatStatusLabel(currentStatus)}
                </Text>
              </View>
            </View>
          </LinearGradient>

          {isEditing ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeadingRow}>
                <View>
                  <Text style={styles.sectionTitle}>Edit profile</Text>

                  <Text style={styles.sectionSubtitle}>
                    Update your public username.
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel editing"
                  onPress={cancelEditing}
                  style={({ pressed }) => [
                    styles.closeButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name="close"
                    size={20}
                    color={COLORS.textSecondary}
                  />
                </Pressable>
              </View>

              <View style={styles.formContainer}>
                <AppTextField
                  label="Username"
                  icon="person-outline"
                  placeholder="Enter username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={username}
                  error={usernameError}
                  onChangeText={(value) => {
                    setUsername(value);
                    setUsernameError(undefined);
                  }}
                  onSubmitEditing={() => {
                    void handleSaveProfile();
                  }}
                />

                <AppButton
                  title="Save changes"
                  isLoading={isSaving}
                  disabled={isSaving}
                  onPress={() => {
                    void handleSaveProfile();
                  }}
                />
              </View>
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Presence status</Text>

            <Text style={styles.sectionSubtitle}>
              Let other players know when you are available.
            </Text>
          </View>

          <View style={styles.statusGrid}>
            {USER_STATUS_OPTIONS.map((option) => {
              const isSelected = option.value === currentStatus;

              const isUpdating = option.value === updatingStatus;

              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: isSelected,
                    disabled: Boolean(updatingStatus),
                  }}
                  disabled={Boolean(updatingStatus)}
                  onPress={() => {
                    void handleStatusChange(option.value);
                  }}
                  style={({ pressed }) => [
                    styles.statusCard,
                    isSelected && styles.selectedStatusCard,
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.statusIcon,
                      {
                        backgroundColor: option.backgroundColor,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isUpdating ? "sync-outline" : option.icon}
                      size={22}
                      color={option.color}
                    />
                  </View>

                  <View style={styles.statusTextContainer}>
                    <Text style={styles.statusTitle}>{option.label}</Text>

                    <Text style={styles.statusDescription}>
                      {isUpdating ? "Updating..." : option.description}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.selectionCircle,
                      isSelected && styles.selectedCircle,
                    ]}
                  >
                    {isSelected ? (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={COLORS.white}
                      />
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Account information</Text>

            <Text style={styles.sectionSubtitle}>
              Details associated with your account.
            </Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Email address</Text>

                <Text numberOfLines={1} style={styles.infoValue}>
                  {user?.email ?? "Not available"}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="finger-print-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>User ID</Text>

                <Text numberOfLines={1} style={styles.infoValue}>
                  {user?.id ?? "Not available"}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="ribbon-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Account role</Text>

                <Text style={styles.infoValue}>
                  {formatStatusLabel(user?.role)}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            onPress={handleSignOut}
            style={({ pressed }) => [
              styles.signOutButton,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.signOutIcon}>
              <Ionicons
                name="log-out-outline"
                size={21}
                color={COLORS.danger}
              />
            </View>

            <View style={styles.signOutTextContainer}>
              <Text style={styles.signOutTitle}>Sign out</Text>

              <Text style={styles.signOutSubtitle}>
                End your current session on this device.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.textMuted}
            />
          </Pressable>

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
    paddingTop: SPACING.lg,
  },

  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  pageEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    color: COLORS.primary,
  },

  pageTitle: {
    marginTop: 2,
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  editButton: {
    minHeight: 42,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
  },

  editButtonText: {
    marginLeft: SPACING.xs,
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
  },

  pressed: {
    opacity: 0.7,
  },

  profileHero: {
    marginTop: SPACING.xl,
    padding: SPACING.xxl,
    borderRadius: RADIUS.xxl,
    alignItems: "center",
    overflow: "hidden",
    ...SHADOWS.card,
  },

  heroCircleOne: {
    position: "absolute",
    top: -70,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: RADIUS.round,
    backgroundColor: "rgba(255,255,255,0.08)",
  },

  heroCircleTwo: {
    position: "absolute",
    bottom: -80,
    left: -45,
    width: 180,
    height: 180,
    borderRadius: RADIUS.round,
    backgroundColor: "rgba(255,255,255,0.06)",
  },

  avatarBorder: {
    padding: 4,
    backgroundColor: "rgba(255,255,255,0.24)",
    borderRadius: RADIUS.round,
  },

  avatar: {
    width: 86,
    height: 86,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontSize: 30,
    fontWeight: "900",
    color: COLORS.white,
  },

  displayName: {
    marginTop: SPACING.lg,
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.white,
  },

  usernameText: {
    marginTop: SPACING.xs,
    fontSize: 14,
    color: "rgba(255,255,255,0.74)",
  },

  heroBadges: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: SPACING.sm,
  },

  heroBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  heroBadgeText: {
    marginLeft: SPACING.xs,
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.white,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.round,
  },

  sectionCard: {
    marginTop: SPACING.lg,
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  sectionHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  closeButton: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  formContainer: {
    marginTop: SPACING.xl,
  },

  sectionHeader: {
    marginTop: SPACING.xxxl,
    marginBottom: SPACING.lg,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  sectionSubtitle: {
    marginTop: SPACING.xs,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },

  statusGrid: {
    gap: SPACING.md,
  },

  statusCard: {
    minHeight: 78,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  selectedStatusCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },

  statusIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  statusTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  statusTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  statusDescription: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  selectionCircle: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedCircle: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },

  infoCard: {
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    ...SHADOWS.small,
  },

  infoRow: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
  },

  infoIcon: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  infoTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  infoLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  infoValue: {
    marginTop: 3,
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  divider: {
    height: 1,
    marginLeft: 54,
    backgroundColor: COLORS.border,
  },

  signOutButton: {
    minHeight: 78,
    marginTop: SPACING.xxxl,
    padding: SPACING.lg,
    backgroundColor: "#FFF4F4",
    borderWidth: 1,
    borderColor: "#F7D8D8",
    borderRadius: RADIUS.xl,
    flexDirection: "row",
    alignItems: "center",
  },

  signOutIcon: {
    width: 44,
    height: 44,
    backgroundColor: "#FDE3E3",
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  signOutTextContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  signOutTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.danger,
  },

  signOutSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  bottomSpacing: {
    height: SPACING.xxxl,
  },
});
