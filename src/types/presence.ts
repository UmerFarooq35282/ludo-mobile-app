import type { UserStatus } from "@/constants/presence-status";

export interface PresenceUpdatedPayload {
  userId: string;
  status: UserStatus;
  lastSeenAt: string | null;
}
