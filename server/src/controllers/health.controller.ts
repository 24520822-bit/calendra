import type { RequestHandler } from "express";

import { getHealthStatus } from "../services/health.service";
import { successResponse } from "../utils/api-response";

export const getHealth: RequestHandler = (_req, res) => {
  const health = getHealthStatus();

  res.status(200).json(successResponse(health));
};
