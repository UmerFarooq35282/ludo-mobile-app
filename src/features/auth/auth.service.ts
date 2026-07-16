import type { AuthSession, SignInPayload, SignUpPayload } from "./auth.types";

const SIMULATED_NETWORK_DELAY = 600;

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function createAccessToken(): string {
  const randomPart = Math.random().toString(36).slice(2);

  return `demo-token-${Date.now()}-${randomPart}`;
}

function getNameFromEmail(email: string): string {
  const emailName = email.split("@")[0];

  return emailName
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export async function signInRequest(
  payload: SignInPayload,
): Promise<AuthSession> {
  await wait(SIMULATED_NETWORK_DELAY);

  return {
    accessToken: createAccessToken(),

    user: {
      id: `user-${Date.now()}`,
      fullName: getNameFromEmail(payload.email),
      email: payload.email.trim().toLowerCase(),
    },
  };
}

export async function signUpRequest(
  payload: SignUpPayload,
): Promise<AuthSession> {
  await wait(SIMULATED_NETWORK_DELAY);

  return {
    accessToken: createAccessToken(),

    user: {
      id: `user-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
    },
  };
}
