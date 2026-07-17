import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  getCurrentUserRequest,
  updateCurrentUserRequest,
  updateUserStatusRequest,
  type UpdateProfilePayload,
} from "@/services/api/user.service";

import type { UserStatus } from "@/constants/presence-status";
import { logoutRequest, signInRequest, signUpRequest } from "./auth.service";

import {
  clearSession,
  getCurrentSession,
  hydrateSession,
  saveSession,
  subscribeToSession,
} from "./auth.session";

import type {
  AuthSession,
  AuthUser,
  SignInPayload,
  SignUpPayload,
} from "./auth.types";

import {
  connectSocket,
  disconnectSocket,
} from "@/services/socket/socket-client";

interface AuthContextValue {
  session: AuthSession | null;
  user: AuthUser | null;
  isLoading: boolean;

  signIn: (payload: SignInPayload) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;

  refreshUser: () => Promise<void>;

  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;

  updatePresenceStatus: (status: UserStatus) => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToSession((nextSession) => {
      setSession(nextSession);
    });

    async function bootstrapAuthentication(): Promise<void> {
      try {
        const storedSession = await hydrateSession();

        if (!storedSession) {
          return;
        }

        const currentUser = await getCurrentUserRequest();

        const latestSession = getCurrentSession();

        if (!latestSession) {
          return;
        }

        await saveSession({
          ...latestSession,
          user: currentUser,
        });
      } catch (error) {
        console.error("Unable to restore authenticated user:", error);

        await clearSession();
      } finally {
        setIsLoading(false);
      }
    }
    void bootstrapAuthentication();

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!session?.accessToken) {
      disconnectSocket();
      return;
    }

    connectSocket(session.accessToken);

    return () => {
      disconnectSocket();
    };
  }, [session?.accessToken]);

  const persistUpdatedUser = useCallback(
    async (nextUser: AuthUser): Promise<void> => {
      const activeSession = getCurrentSession();

      if (!activeSession) {
        throw new Error("No authenticated session is available.");
      }

      await saveSession({
        ...activeSession,
        user: nextUser,
      });
    },
    [],
  );

  const signIn = useCallback(async (payload: SignInPayload): Promise<void> => {
    const nextSession = await signInRequest(payload);

    await saveSession(nextSession);
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload): Promise<void> => {
    const nextSession = await signUpRequest(payload);

    await saveSession(nextSession);
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    const activeSession = getCurrentSession();

    try {
      await logoutRequest(activeSession?.refreshToken ?? null);
    } catch (error) {
      console.error("Backend logout request failed:", error);
    } finally {
      await clearSession();
    }
  }, []);
  const refreshUser = useCallback(async (): Promise<void> => {
    const nextUser = await getCurrentUserRequest();

    await persistUpdatedUser(nextUser);
  }, [persistUpdatedUser]);

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload): Promise<void> => {
      const updatedUser = await updateCurrentUserRequest(payload);

      await persistUpdatedUser(updatedUser);
    },
    [persistUpdatedUser],
  );

  const updatePresenceStatus = useCallback(
    async (status: UserStatus): Promise<void> => {
      const updatedUser = await updateUserStatusRequest(status);

      await persistUpdatedUser(updatedUser);
    },
    [persistUpdatedUser],
  );

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,

      signIn,
      signUp,
      signOut,

      refreshUser,
      updateProfile,
      updatePresenceStatus,
    }),
    [
      session,
      isLoading,

      signIn,
      signUp,
      signOut,

      refreshUser,
      updateProfile,
      updatePresenceStatus,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
