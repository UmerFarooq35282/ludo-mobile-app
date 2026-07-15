import { Pressable, StyleSheet, Text, View } from "react-native";

interface PlayerCardProps {
  name: string;
  coins: number;
  isOnline: boolean;
  isInvited: boolean;
  onInvite: () => void;
}

export function PlayerCard({
  name,
  coins,
  isOnline,
  isInvited,
  onInvite,
}: PlayerCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.playerInformation}>
        <View style={styles.nameRow}>
          <View
            style={[
              styles.statusIndicator,
              isOnline ? styles.onlineIndicator : styles.offlineIndicator,
            ]}
          />

          <Text style={styles.playerName}>{name}</Text>
        </View>

        <Text style={styles.coinText}>{coins} coins</Text>

        <Text style={styles.statusText}>{isOnline ? "Online" : "Offline"}</Text>
      </View>

      <Pressable
        disabled={!isOnline || isInvited}
        onPress={onInvite}
        style={({ pressed }) => [
          styles.inviteButton,
          (!isOnline || isInvited) && styles.disabledButton,
          pressed && isOnline && !isInvited && styles.pressedButton,
        ]}
      >
        <Text style={styles.buttonText}>
          {isInvited ? "Invited" : isOnline ? "Invite" : "Offline"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    padding: 16,
    marginBottom: 12,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 3,
  },

  playerInformation: {
    flex: 1,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusIndicator: {
    width: 10,
    height: 10,
    marginRight: 8,
    borderRadius: 5,
  },

  onlineIndicator: {
    backgroundColor: "#20a957",
  },

  offlineIndicator: {
    backgroundColor: "#9ca3af",
  },

  playerName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  coinText: {
    marginTop: 6,
    fontSize: 14,
    color: "#d97706",
  },

  statusText: {
    marginTop: 4,
    fontSize: 13,
    color: "#6b7280",
  },

  inviteButton: {
    minWidth: 85,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#2563eb",
    borderRadius: 10,
    alignItems: "center",
  },

  disabledButton: {
    backgroundColor: "#9ca3af",
  },

  pressedButton: {
    opacity: 0.7,
  },

  buttonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
});
