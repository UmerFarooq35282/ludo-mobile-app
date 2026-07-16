import { serverClient } from "./api-client";

export interface BackendHealthResponse {
  status?: string;
  message?: string;
  [key: string]: unknown;
}

export async function checkBackendHealth(): Promise<BackendHealthResponse> {
  const response = await serverClient.get<BackendHealthResponse>("/health");

  return response.data;
}
