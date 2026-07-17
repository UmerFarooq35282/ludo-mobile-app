export const API_ROUTES = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
  },

  USERS: {
    ME: "/users/me",
    STATUS: "/users/me/status",

    SEARCH: "/users/search",
    BY_ID: (userId: string) => `/users/${userId}`,
  },
} as const;
