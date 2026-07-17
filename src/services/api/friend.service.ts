import { API_ROUTES } from "@/constants/api-routes";

import {
    normalizeFriendRequest,
    normalizePaginationMeta,
    normalizeRequestList,
    normalizeUserList,
} from "@/features/friends/friend.contract";

import type { FriendRequest, FriendUser, PaginatedUsers } from "@/types/friend";

import { apiClient } from "./api-client";

export async function searchUsersRequest(
  query: string,
  page = 1,
  limit = 20,
): Promise<PaginatedUsers> {
  const response = await apiClient.get(API_ROUTES.USERS.SEARCH, {
    params: {
      q: query.trim(),
      page,
      limit,
    },
  });

  return {
    users: normalizeUserList(response.data),
    meta: normalizePaginationMeta(response.data),
  };
}

export async function sendFriendRequest(
  receiverId: string,
): Promise<FriendRequest | null> {
  const response = await apiClient.post(
    API_ROUTES.FRIENDS.SEND_REQUEST(receiverId),
    {},
  );

  try {
    const data = response.data?.data ?? response.data;

    return normalizeFriendRequest(data);
  } catch (err) {
    console.log(err);

    return null;
  }
}

export async function getIncomingRequests(): Promise<FriendRequest[]> {
  const response = await apiClient.get(API_ROUTES.FRIENDS.INCOMING_REQUESTS);

  return normalizeRequestList(response.data);
}

export async function getOutgoingRequests(): Promise<FriendRequest[]> {
  const response = await apiClient.get(API_ROUTES.FRIENDS.OUTGOING_REQUESTS);

  return normalizeRequestList(response.data);
}

export async function acceptFriendRequest(requestId: string): Promise<void> {
  await apiClient.patch(API_ROUTES.FRIENDS.ACCEPT_REQUEST(requestId));
}

export async function rejectFriendRequest(requestId: string): Promise<void> {
  await apiClient.patch(API_ROUTES.FRIENDS.REJECT_REQUEST(requestId));
}

export async function cancelFriendRequest(requestId: string): Promise<void> {
  await apiClient.delete(API_ROUTES.FRIENDS.CANCEL_REQUEST(requestId));
}

export async function getFriendsRequest(): Promise<FriendUser[]> {
  const response = await apiClient.get(API_ROUTES.FRIENDS.LIST);

  return normalizeUserList(response.data);
}

export async function removeFriendRequest(friendId: string): Promise<void> {
  await apiClient.delete(API_ROUTES.FRIENDS.REMOVE_FRIEND(friendId));
}
