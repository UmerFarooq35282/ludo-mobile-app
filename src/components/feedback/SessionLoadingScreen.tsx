import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SPACING } from "@/theme";

export function SessionLoadingScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.logo}
      >
        <Ionicons name="game-controller" size={36} color={COLORS.white} />
      </LinearGradient>

      <Text style={styles.title}>Ludo Arena</Text>

      <ActivityIndicator
        size="small"
        color={COLORS.primary}
        style={styles.loader}
      />

      <Text style={styles.message}>Restoring your session...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.xxl,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: SPACING.lg,
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  loader: {
    marginTop: SPACING.xxl,
  },

  message: {
    marginTop: SPACING.md,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
