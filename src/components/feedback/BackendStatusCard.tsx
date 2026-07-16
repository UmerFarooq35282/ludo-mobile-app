import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { checkBackendHealth } from "@/services/api/health.service";
import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

type ConnectionStatus = "checking" | "connected" | "failed";

export function BackendStatusCard() {
  const [status, setStatus] = useState<ConnectionStatus>("checking");

  async function testConnection(): Promise<void> {
    try {
      setStatus("checking");

      await checkBackendHealth();

      setStatus("connected");
    } catch (error) {
      console.error("Backend connection failed:", error);

      setStatus("failed");
    }
  }

  useEffect(() => {
    void testConnection();
  }, []);

  const isChecking = status === "checking";
  const isConnected = status === "connected";

  return (
    <View style={styles.card}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: isConnected
              ? "#E4F8EF"
              : status === "failed"
                ? "#FDECEC"
                : COLORS.primaryLight,
          },
        ]}
      >
        {isChecking ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <Ionicons
            name={isConnected ? "cloud-done-outline" : "cloud-offline-outline"}
            size={22}
            color={isConnected ? COLORS.success : COLORS.danger}
          />
        )}
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>Backend connection</Text>

        <Text style={styles.message}>
          {isChecking
            ? "Checking server..."
            : isConnected
              ? "Backend is online"
              : "Unable to reach backend"}
        </Text>
      </View>

      {status === "failed" ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void testConnection();
          }}
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  textContainer: {
    flex: 1,
    marginLeft: SPACING.md,
  },

  title: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  message: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  retryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  retryText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  pressed: {
    opacity: 0.6,
  },
});
