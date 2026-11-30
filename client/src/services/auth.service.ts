import type { ApiResponse } from "@/models/api.model";
import type { AuthUser, LoginResult } from "@/models/auth.model";
import { api } from "./api";

export async function login(name: string) {
  const response = await api.post<ApiResponse<LoginResult>>("/auth/login", {
    name,
  });
  return response.data.data;
}

export async function getCurrentUser(signal: AbortSignal) {
  const response = await api.get<ApiResponse<AuthUser>>("/auth/me", { signal });
  return response.data.data;
}
