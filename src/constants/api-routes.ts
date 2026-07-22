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
  CONVERSATIONS: {
    LIST: "/conversations",

    PRIVATE: "/conversations/private",

    GROUPS: "/conversations/groups",

    DETAILS: (conversationId: string) => `/conversations/${conversationId}`,

    ADD_MEMBER: (conversationId: string) =>
      `/conversations/${conversationId}/members`,

    REMOVE_MEMBER: (conversationId: string, userId: string) =>
      `/conversations/${conversationId}/members/${userId}`,
  },

  MESSAGES: {
    LIST: (conversationId: string) =>
      `/messages/conversations/${conversationId}`,

    SEND: (conversationId: string) =>
      `/messages/conversations/${conversationId}`,

    READ: (messageId: string) => `/messages/${messageId}/read`,

    DELETE: (messageId: string) => `/messages/${messageId}`,
  },
  GAMES: {
    CREATE: "/games",

    JOIN: "/games/join",

    MINE: "/games/mine",

    MATCHMAKING: "/games/matchmaking",

    DETAILS: (roomCode: string) => `/games/${roomCode}`,

    READY: (roomCode: string) => `/games/${roomCode}/ready`,

    START: (roomCode: string) => `/games/${roomCode}/start`,

    ROLL: (roomCode: string) => `/games/${roomCode}/roll`,

    MOVE: (roomCode: string) => `/games/${roomCode}/move`,

    LEAVE: (roomCode: string) => `/games/${roomCode}/leave`,
  },
  GAME_INVITES: {
    CREATE: "/game-invites",

    RECEIVED: "/game-invites/received",

    SENT: "/game-invites/sent",

    ACCEPT: (inviteId: string) => `/game-invites/${inviteId}/accept`,

    DECLINE: (inviteId: string) => `/game-invites/${inviteId}/decline`,

    CANCEL: (inviteId: string) => `/game-invites/${inviteId}/cancel`,
  },
} as const;
