import { StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SPACING } from "@/theme";

interface TypingIndicatorProps {
  username: string;
}

export function TypingIndicator({ username }: TypingIndicatorProps) {
  return (
    <View style={styles.container}>
      <View style={styles.dots}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

      <Text style={styles.text}>{username} is typing...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    flexDirection: "row",
    alignItems: "center",
  },

  dots: {
    paddingHorizontal: 8,
    height: 24,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: RADIUS.round,
    flexDirection: "row",
    alignItems: "center",
  },

  dot: {
    width: 5,
    height: 5,
    marginHorizontal: 2,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.round,
  },

  text: {
    marginLeft: SPACING.sm,
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
