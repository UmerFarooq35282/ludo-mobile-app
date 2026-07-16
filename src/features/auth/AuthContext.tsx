import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    getStoredSession,
    removeStoredSession,
    storeSession,
} from "./auth.storage";

import { signInRequest, signUpRequest } from "./auth.service";

import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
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
    let componentIsActive = true;

    async function restoreSession(): Promise<void> {
      try {
        const storedSession = await getStoredSession();

        if (componentIsActive) {
          setSession(storedSession);
        }
      } finally {
        if (componentIsActive) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      componentIsActive = false;
    };
  }, []);

  const signIn = useCallback(async (payload: SignInPayload): Promise<void> => {
    const nextSession = await signInRequest(payload);

    await storeSession(nextSession);
    setSession(nextSession);
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload): Promise<void> => {
    const nextSession = await signUpRequest(payload);

    await storeSession(nextSession);
    setSession(nextSession);
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    await removeStoredSession();
    setSession(null);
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
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}

import { COLORS, RADIUS, SPACING } from "@/theme";

export function SessionLoadingScreen() {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.logo}
      >
        <Ionicons name="game-controller" size={36} color={COLORS.white} />
      </LinearGradient>

      <Text style={styles.title}>Ludo Arena</Text>

      <ActivityIndicator
        size="small"
        color={COLORS.primary}
        style={styles.loader}
      />

      <Text style={styles.message}>Restoring your session...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.xxl,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.xl,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: SPACING.lg,
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.textPrimary,
  },

  loader: {
    marginTop: SPACING.xxl,
  },

  message: {
    marginTop: SPACING.md,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
