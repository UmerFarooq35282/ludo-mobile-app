import { USER_STATUS, isUserStatus } from "@/constants/presence-status";

import type { FriendRequest, FriendUser, PaginationMeta } from "@/types/friend";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function getRecord(value: unknown): UnknownRecord | null {
  return isRecord(value) ? value : null;
}

function getString(...values: unknown[]): string | undefined {
  return values.find(
    (value): value is string =>
      typeof value === "string" && value.trim().length > 0,
  );
}

function getNumber(...values: unknown[]): number | undefined {
  return values.find(
    (value): value is number =>
      typeof value === "number" && Number.isFinite(value),
  );
}

export function unwrapApiData(payload: unknown): unknown {
  const root = getRecord(payload);

  if (!root) {
    return payload;
  }

  return root.data ?? payload;
}

export function normalizeFriendUser(payload: unknown): FriendUser {
  const user = getRecord(payload);

  if (!user) {
    throw new Error("Backend returned an invalid user.");
  }

  const id = getString(user.id, user._id);
  const username = getString(user.username, user.name);

  if (!id || !username) {
    throw new Error("User response is missing id or username.");
  }

  const rawStatus = getString(user.status);

  return {
    id,
    username,

    email: getString(user.email),

    avatarUrl: getString(user.avatarUrl, user.avatar) ?? null,

    bio: getString(user.bio) ?? null,

    status:
      rawStatus && isUserStatus(rawStatus) ? rawStatus : USER_STATUS.OFFLINE,

    lastSeenAt: getString(user.lastSeenAt, user.last_seen_at) ?? null,
  };
}

export function normalizeUserList(payload: unknown): FriendUser[] {
  const data = unwrapApiData(payload);

  if (Array.isArray(data)) {
    return data.map(normalizeFriendUser);
  }

  const record = getRecord(data);

  const possibleUsers = record?.users ?? record?.friends ?? record?.results;

  if (!Array.isArray(possibleUsers)) {
    return [];
  }

  return possibleUsers.map(normalizeFriendUser);
}

function createUnknownUser(id: string): FriendUser {
  return {
    id,
    username: "Unknown player",
    status: USER_STATUS.OFFLINE,
  };
}

function normalizeRequestUser(value: unknown): FriendUser {
  if (typeof value === "string") {
    return createUnknownUser(value);
  }

  return normalizeFriendUser(value);
}

export function normalizeFriendRequest(payload: unknown): FriendRequest {
  const request = getRecord(payload);

  if (!request) {
    throw new Error("Backend returned an invalid friend request.");
  }

  const id = getString(request.id, request._id);

  if (!id) {
    throw new Error("Friend request is missing its id.");
  }

  const senderValue = request.sender ?? request.requester ?? request.from;

  const receiverValue = request.receiver ?? request.recipient ?? request.to;

  if (!senderValue || !receiverValue) {
    throw new Error("Friend request is missing sender or receiver.");
  }

  return {
    id,

    status: getString(request.status) ?? "PENDING",

    sender: normalizeRequestUser(senderValue),
    receiver: normalizeRequestUser(receiverValue),

    createdAt: getString(request.createdAt) ?? null,

    updatedAt: getString(request.updatedAt) ?? null,
  };
}

export function normalizeRequestList(payload: unknown): FriendRequest[] {
  const data = unwrapApiData(payload);

  if (Array.isArray(data)) {
    return data.map(normalizeFriendRequest);
  }

  const record = getRecord(data);

  const possibleRequests =
    record?.requests ?? record?.incomingRequests ?? record?.outgoingRequests;

  if (!Array.isArray(possibleRequests)) {
    return [];
  }

  return possibleRequests.map(normalizeFriendRequest);
}

export function normalizePaginationMeta(
  payload: unknown,
): PaginationMeta | null {
  const root = getRecord(payload);
  const meta = getRecord(root?.meta);

  if (!meta) {
    return null;
  }

  const page = getNumber(meta.page);
  const limit = getNumber(meta.limit);
  const total = getNumber(meta.total);

  const totalPages =
    getNumber(meta.totalPages, meta.pages) ??
    (page && limit && total ? Math.ceil(total / limit) : undefined);

  if (
    page === undefined ||
    limit === undefined ||
    total === undefined ||
    totalPages === undefined
  ) {
    return null;
  }

  return {
    page,
    limit,
    total,
    totalPages,
  };
}
