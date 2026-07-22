import "@/services/api/api.interceptors";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { SessionLoadingScreen } from "@/components/feedback/SessionLoadingScreen";
import { AuthProvider, useAuth } from "@/features/auth/AuthContext";
import { GameInviteProvider } from "@/features/game-invite/GameInviteContext";
import { COLORS } from "@/theme";

function RootNavigator() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <SessionLoadingScreen />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,

        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={Boolean(session)}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <GameInviteProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </GameInviteProvider>
    </AuthProvider>
  );
}
