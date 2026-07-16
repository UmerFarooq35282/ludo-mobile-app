import { API_ROUTES } from "@/constants/api-routes";
import { normalizeUserResponse } from "@/features/auth/auth.contract";

import type { AuthUser } from "@/features/auth/auth.types";

import { apiClient } from "./api-client";

export async function getCurrentUserRequest(): Promise<AuthUser> {
  const response = await apiClient.get(API_ROUTES.USERS.ME);

  return normalizeUserResponse(response.data);
}
