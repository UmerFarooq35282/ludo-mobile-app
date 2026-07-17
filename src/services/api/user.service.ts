import { API_ROUTES } from "@/constants/api-routes";

import type { UserStatus } from "@/constants/presence-status";

import { normalizeUserResponse } from "@/features/auth/auth.contract";

import type { AuthUser } from "@/features/auth/auth.types";

import { apiClient } from "./api-client";

export interface UpdateProfilePayload {
  username?: string;
  avatarUrl?: string;
  bio?: string;
}

export async function getCurrentUserRequest(): Promise<AuthUser> {
  const response = await apiClient.get(API_ROUTES.USERS.ME);

  return normalizeUserResponse(response.data);
}

export async function updateCurrentUserRequest(
  payload: UpdateProfilePayload,
): Promise<AuthUser> {
  const response = await apiClient.patch(API_ROUTES.USERS.ME, payload);

  return normalizeUserResponse(response.data);
}

export async function updateUserStatusRequest(
  status: UserStatus,
): Promise<AuthUser> {
  const response = await apiClient.patch(API_ROUTES.USERS.STATUS, {
    status,
  });

  return normalizeUserResponse(response.data);
}
