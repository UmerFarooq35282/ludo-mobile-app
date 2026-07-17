import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { USER_STATUS, type UserStatus } from "@/constants/presence-status";

import { COLORS, RADIUS } from "@/theme";

interface UserAvatarProps {
  username: string;
  status: UserStatus;
  size?: number;
}

function getStatusColor(status: UserStatus): string {
  switch (status) {
    case USER_STATUS.ONLINE:
      return COLORS.success;

    case USER_STATUS.AWAY:
      return COLORS.warning;

    case USER_STATUS.BUSY:
      return COLORS.danger;

    default:
      return COLORS.textMuted;
  }
}

export function UserAvatar({ username, status, size = 54 }: UserAvatarProps) {
  return (
    <View>
      <LinearGradient
        colors={["#5B4BFF", "#8C7FFF"]}
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
          },
        ]}
      >
        <Text style={styles.initial}>{username.charAt(0).toUpperCase()}</Text>
      </LinearGradient>

      <View
        style={[
          styles.status,
          {
            backgroundColor: getStatusColor(status),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    borderRadius: RADIUS.round,
    alignItems: "center",
    justifyContent: "center",
  },

  initial: {
    fontSize: 19,
    fontWeight: "900",
    color: COLORS.white,
  },

  status: {
    position: "absolute",
    right: 0,
    bottom: 1,
    width: 15,
    height: 15,
    borderWidth: 3,
    borderColor: COLORS.surface,
    borderRadius: RADIUS.round,
  },
});
