import {
    AxiosHeaders,
    type AxiosError,
    type InternalAxiosRequestConfig,
} from "axios";

import {
    clearSession,
    getCurrentSession,
    saveSession,
} from "@/features/auth/auth.session";

import { refreshSessionRequest } from "@/features/auth/auth.service";

import { apiClient } from "./api-client";

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let refreshPromise: ReturnType<typeof refreshSessionRequest> | null = null;

apiClient.interceptors.request.use(
  (config) => {
    const session = getCurrentSession();

    if (session?.accessToken) {
      config.headers = AxiosHeaders.from(config.headers);

      config.headers.set("Authorization", `Bearer ${session.accessToken}`);
    }

    return config;
  },
  (error: unknown) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const request = error.config as RetriableRequestConfig | undefined;

    if (error.response?.status !== 401 || !request || request._retry) {
      return Promise.reject(error);
    }

    const session = getCurrentSession();

    if (!session?.refreshToken) {
      await clearSession();

      return Promise.reject(error);
    }

    request._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshSessionRequest(
          session.refreshToken,
          session.user,
        );
      }

      const refreshedSession = await refreshPromise;

      await saveSession(refreshedSession);

      request.headers = AxiosHeaders.from(request.headers);

      request.headers.set(
        "Authorization",
        `Bearer ${refreshedSession.accessToken}`,
      );

      return apiClient(request);
    } catch (refreshError) {
      await clearSession();

      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  },
);
