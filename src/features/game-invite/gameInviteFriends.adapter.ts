import { getFriendsRequest } from "@/services/api/friend.service";

import type { InviteableGameFriend } from "@/types/game-invite";

type UnknownRecord = Record<string, unknown>;

function getRecord(value: unknown): UnknownRecord | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function getString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return undefined;
}

function getId(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  const record = getRecord(value);

  if (!record) {
    return undefined;
  }

  return getString(record.id, record._id);
}

function getFriendCandidate(
  value: unknown,
  currentUserId: string,
): UnknownRecord | null {
  const relationship = getRecord(value);

  if (!relationship) {
    return null;
  }

  /*
   * Supports common friendship response shapes:
   *
   * { friend: {...} }
   * { user: {...} }
   * { requester: {...}, recipient: {...} }
   * { sender: {...}, receiver: {...} }
   */
  const directFriend =
    getRecord(relationship.friend) ?? getRecord(relationship.user);

  if (directFriend) {
    return directFriend;
  }

  const firstUser =
    getRecord(relationship.requester) ?? getRecord(relationship.sender);

  const secondUser =
    getRecord(relationship.recipient) ?? getRecord(relationship.receiver);

  if (!firstUser || !secondUser) {
    /*
     * Sometimes the response itself is already
     * the friend user.
     */
    if (
      getId(relationship) &&
      getString(relationship.username, relationship.name)
    ) {
      return relationship;
    }

    return null;
  }

  if (getId(firstUser) === currentUserId) {
    return secondUser;
  }

  return firstUser;
}

function normalizeFriend(
  value: unknown,
  currentUserId: string,
): InviteableGameFriend | null {
  const friend = getFriendCandidate(value, currentUserId);

  if (!friend) {
    return null;
  }

  const id = getId(friend);

  if (!id || id === currentUserId) {
    return null;
  }

  return {
    id,

    username:
      getString(friend.username, friend.name, friend.displayName) ?? "Player",

    avatarUrl:
      getString(friend.avatarUrl, friend.avatar, friend.profileImage) ?? null,

    status: getString(friend.status, friend.presenceStatus) ?? "OFFLINE",
  };
}

function getFriendCollection(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  const root = getRecord(payload);

  if (!root) {
    return [];
  }

  if (Array.isArray(root.friends)) {
    return root.friends;
  }

  if (Array.isArray(root.data)) {
    return root.data;
  }

  const nestedData = getRecord(root.data);

  if (nestedData && Array.isArray(nestedData.friends)) {
    return nestedData.friends;
  }

  return [];
}

export async function loadInviteableFriends(
  currentUserId: string,
): Promise<InviteableGameFriend[]> {
  /*
   * Adjust arguments only when your existing
   * getFriendsRequest signature differs.
   */
  const response = await getFriendsRequest();

  const friends = getFriendCollection(response)
    .map((item) => normalizeFriend(item, currentUserId))
    .filter((friend): friend is InviteableGameFriend => Boolean(friend));

  const uniqueFriends = new Map<string, InviteableGameFriend>();

  friends.forEach((friend) => {
    uniqueFriends.set(friend.id, friend);
  });

  return Array.from(uniqueFriends.values()).sort((first, second) => {
    const firstOnline = first.status === "ONLINE";

    const secondOnline = second.status === "ONLINE";

    if (firstOnline !== secondOnline) {
      return firstOnline ? -1 : 1;
    }

    return first.username.localeCompare(second.username);
  });
}
