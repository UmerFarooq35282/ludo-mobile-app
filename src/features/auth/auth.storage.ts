import * as SecureStore from "expo-secure-store";

import type { AuthSession } from "./auth.types";

const AUTH_SESSION_KEY = "ludo_arena.auth_session";

export async function readStoredSession(): Promise<AuthSession | null> {
  try {
    const value = await SecureStore.getItemAsync(AUTH_SESSION_KEY);

    if (!value) {
      return null;
    }

    return JSON.parse(value) as AuthSession;
  } catch (error) {
    console.error("Unable to read stored session:", error);

    await SecureStore.deleteItemAsync(AUTH_SESSION_KEY);

    return null;
  }
}

export async function writeStoredSession(session: AuthSession): Promise<void> {
  await SecureStore.setItemAsync(AUTH_SESSION_KEY, JSON.stringify(session));
}

export async function deleteStoredSession(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_SESSION_KEY);
}
