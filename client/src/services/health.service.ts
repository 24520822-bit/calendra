import { serverApi } from "./api";

import type { ApiResponse } from "@/models/api.model";
import type { HealthStatus } from "@/models/health.model";

export async function getHealthStatus(): Promise<HealthStatus> {
  const response = await serverApi.get<ApiResponse<HealthStatus>>("/health");

  return response.data.data;
}
