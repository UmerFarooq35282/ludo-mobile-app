import type { UserStatus } from "@/constants/presence-status";

export interface AuthUser {
  id: string;
  username: string;
  email: string;

  fullName?: string;
  avatarUrl?: string | null;
  bio?: string | null;

  role?: string;
  accountStatus?: string;

  status?: UserStatus;
  lastSeenAt?: string | null;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser;
}

export interface SignInPayload {
  email: string;
  password: string;
}

export interface SignUpPayload {
  username: string;
  email: string;
  password: string;
}
