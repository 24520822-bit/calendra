import axios from "axios";

import { API_PREFIX } from "@/constants/app.constants";
import type { ApiErrorResponse } from "@/models/api.model";
import { expireSession, getSessionToken } from "@/utils/session";

const serverUrl = (
  import.meta.env.VITE_SERVER_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export const serverApi = axios.create({
  baseURL: serverUrl,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api = axios.create({
  baseURL: `${serverUrl}${API_PREFIX}`,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((request) => {
  const token = getSessionToken();
  if (token && request.url !== "/auth/login") {
    request.headers.set("Authorization", `Bearer ${token}`);
  }
  return request;
});

api.interceptors.response.use(undefined, (error: unknown) => {
  const token = getSessionToken();
  if (
    token &&
    axios.isAxiosError(error) &&
    error.response?.status === 401 &&
    error.config?.headers.get("Authorization") === `Bearer ${token}`
  ) {
    expireSession();
  }
  return Promise.reject(error);
});

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.error?.message ?? fallback;
  }
  return fallback;
}
