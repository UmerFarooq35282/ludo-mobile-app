import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { COLORS, LAYOUT, RADIUS, SPACING } from "@/theme";

interface AppButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function AppButton({
  title,
  onPress,
  disabled = false,
  isLoading = false,
}: AppButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabledButton,
        pressed && !isDisabled && styles.pressedButton,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={COLORS.white} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: "100%",
    minHeight: LAYOUT.minimumTouchSize + 8,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.55,
  },

  pressedButton: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.white,
  },
});
