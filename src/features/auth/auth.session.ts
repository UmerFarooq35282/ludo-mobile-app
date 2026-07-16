import {
    deleteStoredSession,
    readStoredSession,
    writeStoredSession,
} from "./auth.storage";

import type { AuthSession } from "./auth.types";

type SessionListener = (session: AuthSession | null) => void;

let currentSession: AuthSession | null = null;

const listeners = new Set<SessionListener>();

function notifyListeners(): void {
  listeners.forEach((listener) => {
    listener(currentSession);
  });
}

export function getCurrentSession(): AuthSession | null {
  return currentSession;
}

export async function hydrateSession(): Promise<AuthSession | null> {
  currentSession = await readStoredSession();

  notifyListeners();

  return currentSession;
}

export async function saveSession(session: AuthSession): Promise<void> {
  await writeStoredSession(session);

  currentSession = session;

  notifyListeners();
}

export async function clearSession(): Promise<void> {
  await deleteStoredSession();

  currentSession = null;

  notifyListeners();
}

export function subscribeToSession(listener: SessionListener): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}
