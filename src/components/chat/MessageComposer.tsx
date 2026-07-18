import Ionicons from "@expo/vector-icons/Ionicons";

import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from "react-native";

import { COLORS, SPACING } from "@/theme";

interface MessageComposerProps {
  value: string;
  isSending: boolean;
  onChangeText: (value: string) => void;
  onSend: () => void;
}

export function MessageComposer({
  value,
  isSending,
  onChangeText,
  onSend,
}: MessageComposerProps) {
  const canSend = Boolean(value.trim()) && !isSending;

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Write a message..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          maxLength={2000}
          style={styles.input}
        />
      </View>

      <Pressable
        disabled={!canSend}
        onPress={onSend}
        style={({ pressed }) => [
          styles.sendButton,
          !canSend && styles.disabledButton,
          pressed && canSend && styles.pressedButton,
        ]}
      >
        {isSending ? (
          <ActivityIndicator size="small" color={COLORS.white} />
        ) : (
          <Ionicons name="send" size={19} color={COLORS.white} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  inputContainer: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 24,
    justifyContent: "center",
  },

  input: {
    minHeight: 46,
    maxHeight: 110,
    paddingTop: 12,
    paddingBottom: 10,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },

  sendButton: {
    width: 48,
    height: 48,
    marginLeft: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.45,
  },

  pressedButton: {
    transform: [{ scale: 0.94 }],
  },
});
