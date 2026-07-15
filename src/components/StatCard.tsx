import Ionicons from "@expo/vector-icons/Ionicons";
import { StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SHADOWS, SPACING } from "@/theme";

import type { DashboardStat } from "@/data/dashboard";

interface StatCardProps {
  stat: DashboardStat;
}

export function StatCard({ stat }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: stat.iconBackground,
          },
        ]}
      >
        <Ionicons name={stat.icon} size={20} color={stat.iconColor} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.value}>{stat.value}</Text>
        <Text style={styles.label}>{stat.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 100,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    ...SHADOWS.small,
  },

  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  textContainer: {
    flex: 1,
    marginLeft: SPACING.sm,
  },

  value: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },

  label: {
    marginTop: 2,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
});
