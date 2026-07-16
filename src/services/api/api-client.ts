import axios from "axios";

import { ENV } from "@/config/env";

const DEFAULT_TIMEOUT = 15_000;

export const publicApiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: DEFAULT_TIMEOUT,
  withCredentials: true,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: DEFAULT_TIMEOUT,
  withCredentials: true,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

export const serverClient = axios.create({
  baseURL: ENV.SERVER_URL,
  timeout: 10_000,

  headers: {
    Accept: "application/json",
  },
});
