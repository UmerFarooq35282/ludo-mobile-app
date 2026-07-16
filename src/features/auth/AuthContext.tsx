import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import { getCurrentUserRequest } from "@/services/api/user.service";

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

interface AuthContextValue {
  session: AuthSession | null;
  user: AuthUser | null;
  isLoading: boolean;

  signIn: (payload: SignInPayload) => Promise<void>;
  signUp: (payload: SignUpPayload) => Promise<void>;
  signOut: () => Promise<void>;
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

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      signIn,
      signUp,
      signOut,
    }),
    [session, isLoading, signIn, signUp, signOut],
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
