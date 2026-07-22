import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import { Alert } from "react-native";

import { useRouter, type Href } from "expo-router";

import {
  GameInviteNotificationModal,
  type GameInviteAction,
} from "@/components/game-invite/GameInviteNotificationModal";

import {
  acceptGameInviteSocket,
  declineGameInviteSocket,
  subscribeToCancelledGameInvites,
  subscribeToReceivedGameInvites,
  subscribeToUpdatedGameInvites,
} from "@/features/game-invite/gameInvite.socket";

import { useAuth } from "@/features/auth/AuthContext";

import {
  acceptGameInviteRequest,
  declineGameInviteRequest,
  getReceivedGameInvitesRequest,
} from "@/services/api/gameInvite.service";

import { getSocket } from "@/services/socket/socket-client";

import type { GameInvite } from "@/types/game-invite";

interface GameInviteContextValue {
  pendingInvites: GameInvite[];
  pendingCount: number;
  activeInvite: GameInvite | null;
  isLoading: boolean;
  refreshInvites: () => Promise<void>;
}

const GameInviteContext = createContext<GameInviteContextValue | undefined>(
  undefined,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (!isRecord(error)) {
    return "The invitation operation failed.";
  }

  const response = isRecord(error.response) ? error.response : null;

  const responseData =
    response && isRecord(response.data) ? response.data : null;

  if (
    typeof responseData?.message === "string" &&
    responseData.message.trim()
  ) {
    return responseData.message;
  }

  if (typeof error.message === "string" && error.message.trim()) {
    return error.message;
  }

  return "The invitation operation failed.";
}

function isPendingInvite(invite: GameInvite): boolean {
  return (
    invite.status === "PENDING" &&
    new Date(invite.expiresAt).getTime() > Date.now()
  );
}

function sortInvites(invitations: GameInvite[]): GameInvite[] {
  return [...invitations].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime(),
  );
}

export function GameInviteProvider({ children }: PropsWithChildren) {
  const router = useRouter();

  const { session, user } = useAuth();

  const currentUserId = user?.id ?? "";

  const [pendingInvites, setPendingInvites] = useState<GameInvite[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  const [action, setAction] = useState<GameInviteAction>(null);
  const [dismissedInviteIds, setDismissedInviteIds] = useState<Set<string>>(
    () => new Set(),
  );

  const activeInvite =
    pendingInvites.find((invite) => !dismissedInviteIds.has(invite.id)) ?? null;

  const removeInvite = useCallback((inviteId: string): void => {
    setPendingInvites((currentInvites) =>
      currentInvites.filter((invite) => invite.id !== inviteId),
    );

    setDismissedInviteIds((currentIds) => {
      const nextIds = new Set(currentIds);

      nextIds.delete(inviteId);

      return nextIds;
    });
  }, []);

  const upsertReceivedInvite = useCallback(
    (invite: GameInvite): void => {
      if (!currentUserId || invite.recipient.id !== currentUserId) {
        return;
      }

      if (!isPendingInvite(invite)) {
        removeInvite(invite.id);
        return;
      }

      setPendingInvites((currentInvites) => {
        const nextInvites = [
          invite,
          ...currentInvites.filter(
            (currentInvite) => currentInvite.id !== invite.id,
          ),
        ];

        return sortInvites(nextInvites);
      });
    },
    [currentUserId, removeInvite],
  );

  const refreshInvites = useCallback(async (): Promise<void> => {
    if (!session?.accessToken || !currentUserId) {
      setPendingInvites([]);
      return;
    }

    try {
      setIsLoading(true);

      const result = await getReceivedGameInvitesRequest(1, 50);

      const pending = result.invitations.filter(
        (invite) =>
          invite.recipient.id === currentUserId && isPendingInvite(invite),
      );

      setPendingInvites(sortInvites(pending));
    } catch (error) {
      console.error("Unable to load game invitations:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId, session?.accessToken]);

  useEffect(() => {
    void refreshInvites();
  }, [refreshInvites]);

  useEffect(() => {
    if (!session?.accessToken || !currentUserId) {
      return;
    }

    let isDisposed = false;
    let hasAttached = false;

    let attachedSocket: ReturnType<typeof getSocket> | null = null;

    let listenerCleanups: Array<() => void> = [];

    let retryTimer: ReturnType<typeof setInterval> | undefined;

    const handleSocketConnect = (): void => {
      void refreshInvites();
    };

    function attachListeners(): boolean {
      if (isDisposed || hasAttached) {
        return hasAttached;
      }

      const socket = getSocket();

      if (!socket) {
        return false;
      }

      attachedSocket = socket;

      listenerCleanups = [
        subscribeToReceivedGameInvites((invite) => {
          if (invite.recipient.id !== currentUserId) {
            return;
          }

          upsertReceivedInvite(invite);
        }),

        subscribeToUpdatedGameInvites((invite) => {
          if (invite.recipient.id !== currentUserId) {
            return;
          }

          if (isPendingInvite(invite)) {
            upsertReceivedInvite(invite);
          } else {
            removeInvite(invite.id);
          }
        }),

        subscribeToCancelledGameInvites((invite) => {
          if (invite.recipient.id === currentUserId) {
            removeInvite(invite.id);
          }
        }),
      ];

      socket.on("connect", handleSocketConnect);

      hasAttached = true;

      if (socket.connected) {
        void refreshInvites();
      }

      return true;
    }

    if (!attachListeners()) {
      retryTimer = setInterval(() => {
        if (attachListeners() && retryTimer) {
          clearInterval(retryTimer);
          retryTimer = undefined;
        }
      }, 300);
    }

    return () => {
      isDisposed = true;

      if (retryTimer) {
        clearInterval(retryTimer);
      }

      if (attachedSocket) {
        attachedSocket.off("connect", handleSocketConnect);
      }

      listenerCleanups.forEach((cleanup) => {
        cleanup();
      });

      listenerCleanups = [];
      attachedSocket = null;
      hasAttached = false;
    };
  }, [
    currentUserId,
    refreshInvites,
    removeInvite,
    session?.accessToken,
    upsertReceivedInvite,
  ]);

  useEffect(() => {
    if (!activeInvite) {
      return;
    }

    const remainingTime =
      new Date(activeInvite.expiresAt).getTime() - Date.now();

    if (remainingTime <= 0) {
      removeInvite(activeInvite.id);
      return;
    }

    const timer = setTimeout(() => {
      removeInvite(activeInvite.id);
    }, remainingTime + 100);

    return () => {
      clearTimeout(timer);
    };
  }, [activeInvite, removeInvite]);

  const handleLater = useCallback((): void => {
    if (!activeInvite || action !== null) {
      return;
    }

    setDismissedInviteIds((currentIds) => {
      const nextIds = new Set(currentIds);

      nextIds.add(activeInvite.id);

      return nextIds;
    });
  }, [action, activeInvite]);

  const handleAccept = useCallback(async (): Promise<void> => {
    if (!activeInvite || action !== null) {
      return;
    }

    try {
      setAction("accept");

      const socket = getSocket();

      const result = socket?.connected
        ? await acceptGameInviteSocket(activeInvite.id)
        : await acceptGameInviteRequest(activeInvite.id);

      removeInvite(activeInvite.id);

      const destination = `/games/${encodeURIComponent(
        result.game.roomCode,
      )}` as Href;

      router.push(destination);
    } catch (error) {
      Alert.alert("Unable to accept invitation", getErrorMessage(error));

      await refreshInvites();
    } finally {
      setAction(null);
    }
  }, [action, activeInvite, refreshInvites, removeInvite, router]);

  const handleDecline = useCallback(async (): Promise<void> => {
    if (!activeInvite || action !== null) {
      return;
    }

    try {
      setAction("decline");

      const socket = getSocket();

      if (socket?.connected) {
        await declineGameInviteSocket(activeInvite.id);
      } else {
        await declineGameInviteRequest(activeInvite.id);
      }

      removeInvite(activeInvite.id);
    } catch (error) {
      Alert.alert("Unable to decline invitation", getErrorMessage(error));

      await refreshInvites();
    } finally {
      setAction(null);
    }
  }, [action, activeInvite, refreshInvites, removeInvite]);

  const contextValue = useMemo<GameInviteContextValue>(
    () => ({
      pendingInvites,

      pendingCount: pendingInvites.length,

      activeInvite,

      isLoading,

      refreshInvites,
    }),
    [activeInvite, isLoading, pendingInvites, refreshInvites],
  );

  return (
    <GameInviteContext.Provider value={contextValue}>
      {children}

      <GameInviteNotificationModal
        visible={Boolean(activeInvite)}
        invite={activeInvite}
        action={action}
        onAccept={() => {
          void handleAccept();
        }}
        onDecline={() => {
          void handleDecline();
        }}
        onLater={handleLater}
      />
    </GameInviteContext.Provider>
  );
}

export function useGameInvites(): GameInviteContextValue {
  const context = useContext(GameInviteContext);

  if (!context) {
    throw new Error("useGameInvites must be used inside GameInviteProvider.");
  }

  return context;
}
