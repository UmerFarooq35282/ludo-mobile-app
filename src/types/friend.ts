import type { UserStatus } from "@/constants/presence-status";

export interface FriendUser {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  status: UserStatus;
  lastSeenAt?: string | null;
}

export interface FriendRequest {
  id: string;
  status: string;

  sender: FriendUser;
  receiver: FriendUser;

  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedUsers {
  users: FriendUser[];
  meta: PaginationMeta | null;
}
