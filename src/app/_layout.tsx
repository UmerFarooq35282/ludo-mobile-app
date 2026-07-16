import "@/services/api/api.interceptors";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { SessionLoadingScreen } from "@/components/feedback/SessionLoadingScreen";
import { AuthProvider, useAuth } from "@/features/auth/AuthContext";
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
      <StatusBar style="dark" />
      <RootNavigator />
    </AuthProvider>
  );
}
