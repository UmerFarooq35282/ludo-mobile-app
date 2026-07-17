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
  FRIENDS: {
    LIST: "/friends",

    SEND_REQUEST: (receiverId: string) => `/friends/requests/${receiverId}`,

    INCOMING_REQUESTS: "/friends/requests/incoming",

    OUTGOING_REQUESTS: "/friends/requests/outgoing",

    ACCEPT_REQUEST: (requestId: string) =>
      `/friends/requests/${requestId}/accept`,

    REJECT_REQUEST: (requestId: string) =>
      `/friends/requests/${requestId}/reject`,

    CANCEL_REQUEST: (requestId: string) => `/friends/requests/${requestId}`,

    REMOVE_FRIEND: (friendId: string) => `/friends/${friendId}`,
  },
} as const;
