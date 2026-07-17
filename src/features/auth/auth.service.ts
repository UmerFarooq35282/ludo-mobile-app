import { API_ROUTES } from "@/constants/api-routes";
import { publicApiClient } from "@/services/api/api-client";

import { normalizeAuthResponse, normalizeUser } from "./auth.contract";

import type {
  AuthSession,
  AuthUser,
  SignInPayload,
  SignUpPayload,
} from "./auth.types";

export async function signInRequest(
  payload: SignInPayload,
): Promise<AuthSession> {
  const response = await publicApiClient.post(API_ROUTES.AUTH.LOGIN, payload);

  const data = response.data.data;

  return {
    user: normalizeUser(data.user),
    accessToken: data.tokens.accessToken,
    refreshToken: data.tokens.refreshToken,
  };
}

export async function signUpRequest(
  payload: SignUpPayload,
): Promise<AuthSession> {
  const response = await publicApiClient.post(API_ROUTES.AUTH.REGISTER, {
    username: payload.username.trim(),
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  });

  return normalizeAuthResponse(response.data);
}

export async function refreshSessionRequest(
  refreshToken: string,
  currentUser: AuthUser,
): Promise<AuthSession> {
  const response = await publicApiClient.post(API_ROUTES.AUTH.REFRESH, {
    refreshToken,
  });

  return normalizeAuthResponse(response.data, currentUser, refreshToken);
}

export async function logoutRequest(
  refreshToken: string | null,
): Promise<void> {
  await publicApiClient.post(
    API_ROUTES.AUTH.LOGOUT,
    refreshToken
      ? {
          refreshToken,
        }
      : {},
  );
}
