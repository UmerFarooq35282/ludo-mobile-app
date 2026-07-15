import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { useState } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    type TextInputProps,
    View,
} from "react-native";

import { COLORS, RADIUS, SPACING } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

interface AppTextFieldProps extends TextInputProps {
  label: string;
  icon: IconName;
  error?: string;
}

export function AppTextField({
  label,
  icon,
  error,
  secureTextEntry = false,
  ...inputProps
}: AppTextFieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);

  const isPasswordField = secureTextEntry;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputContainer, error ? styles.errorInput : null]}>
        <Ionicons
          name={icon}
          size={20}
          color={error ? COLORS.danger : COLORS.textMuted}
        />

        <TextInput
          {...inputProps}
          secureTextEntry={isPasswordField && !passwordVisible}
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />

        {isPasswordField ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              passwordVisible ? "Hide password" : "Show password"
            }
            hitSlop={10}
            onPress={() => setPasswordVisible((current) => !current)}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={COLORS.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: SPACING.lg,
  },

  label: {
    marginBottom: SPACING.sm,
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  inputContainer: {
    minHeight: 54,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
  },

  errorInput: {
    borderColor: COLORS.danger,
  },

  input: {
    flex: 1,
    minHeight: 52,
    marginLeft: SPACING.md,
    fontSize: 15,
    color: COLORS.textPrimary,
  },

  errorText: {
    marginTop: SPACING.xs,
    fontSize: 12,
    color: COLORS.danger,
  },
});
