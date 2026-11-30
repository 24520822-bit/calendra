import type { RequestHandler } from "express";

import { AppError } from "../utils/app-error";

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(
    new AppError(
      404,
      "ROUTE_NOT_FOUND",
      "The requested endpoint does not exist",
    ),
  );
};
