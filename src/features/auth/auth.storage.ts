import * as SecureStore from "expo-secure-store";

import type { AuthSession } from "./auth.types";

const SESSION_STORAGE_KEY = "ludo_arena.auth_session";

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const session = value as Partial<AuthSession>;

  return (
    typeof session.accessToken === "string" &&
    session.accessToken.length > 0 &&
    typeof session.user?.id === "string" &&
    typeof session.user?.fullName === "string" &&
    typeof session.user?.email === "string"
  );
}

export async function getStoredSession(): Promise<AuthSession | null> {
  try {
    const storedValue = await SecureStore.getItemAsync(SESSION_STORAGE_KEY);

    if (!storedValue) {
      return null;
    }

    const parsedValue: unknown = JSON.parse(storedValue);

    if (!isAuthSession(parsedValue)) {
      await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY);
      return null;
    }

    return parsedValue;
  } catch (error) {
    console.error("Unable to restore authentication session:", error);

    await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY);

    return null;
  }
}

export async function storeSession(session: AuthSession): Promise<void> {
  await SecureStore.setItemAsync(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export async function removeStoredSession(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_STORAGE_KEY);
}
