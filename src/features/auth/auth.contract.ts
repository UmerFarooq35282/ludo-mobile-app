import type { AuthSession, AuthUser } from "./auth.types";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function getRecord(value: unknown): UnknownRecord | null {
  return isRecord(value) ? value : null;
}

function getString(...values: unknown[]): string | undefined {
  return values.find(
    (value): value is string => typeof value === "string" && value.length > 0,
  );
}

export function normalizeUser(value: unknown): AuthUser {
  const user = getRecord(value);

  if (!user) {
    throw new Error("Authentication response does not contain a valid user.");
  }

  const id = getString(user.id, user._id);
  const username = getString(user.username, user.userName, user.name);
  const email = getString(user.email);

  if (!id || !username || !email) {
    throw new Error("User response is missing id, username or email.");
  }

  return {
    id,
    username,
    email,
    fullName: getString(user.fullName, user.displayName, user.name),
    avatarUrl:
      getString(user.avatarUrl, user.avatar, user.profileImage) ?? null,
    bio: getString(user.bio) ?? null,
    role: getString(user.role),
    accountStatus: getString(user.accountStatus, user.account_status),
    status: getString(user.status) as AuthUser["status"],
    lastSeenAt: getString(user.lastSeenAt, user.last_seen_at) ?? null,
  };
}

export function normalizeAuthResponse(
  payload: unknown,
  fallbackUser?: AuthUser,
  fallbackRefreshToken?: string | null,
): AuthSession {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid authentication response.");
  }

  const data = getRecord(root.data) ?? root;
  const session = getRecord(data.session) ?? data;

  const tokens =
    getRecord(session.tokens) ??
    getRecord(data.tokens) ??
    getRecord(root.tokens);

  const accessToken = getString(
    session.accessToken,
    session.access_token,
    session.token,
    data.accessToken,
    data.access_token,
    data.token,
    tokens?.accessToken,
    tokens?.access_token,
    tokens?.token,
    root.accessToken,
    root.access_token,
    root.token,
  );

  const refreshToken =
    getString(
      session.refreshToken,
      session.refresh_token,
      data.refreshToken,
      data.refresh_token,
      tokens?.refreshToken,
      tokens?.refresh_token,
      root.refreshToken,
      root.refresh_token,
    ) ??
    fallbackRefreshToken ??
    null;

  const rawUser = session.user ?? data.user ?? root.user;

  const user = rawUser ? normalizeUser(rawUser) : fallbackUser;

  if (!accessToken) {
    throw new Error("Authentication response is missing accessToken.");
  }

  if (!user) {
    throw new Error("Authentication response is missing user information.");
  }

  return {
    accessToken,
    refreshToken,
    user,
  };
}

export function normalizeUserResponse(payload: unknown): AuthUser {
  const root = getRecord(payload);

  if (!root) {
    throw new Error("Backend returned an invalid user response.");
  }

  const data = getRecord(root.data) ?? root;

  return normalizeUser(data.user ?? data);
}
