const rawServerUrl = process.env.EXPO_PUBLIC_SERVER_URL;

if (!rawServerUrl) {
  throw new Error("EXPO_PUBLIC_SERVER_URL is missing. Add it to .env.local.");
}

const serverUrl = rawServerUrl.replace(/\/+$/, "");

export const ENV = {
  SERVER_URL: serverUrl,
  API_URL: `${serverUrl}/api/v1`,
  SOCKET_URL: serverUrl,
} as const;
