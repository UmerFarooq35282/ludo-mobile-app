import axios from "axios";

import { ENV } from "@/config/env";

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: 15_000,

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
