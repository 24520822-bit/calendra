import type { RequestHandler } from "express";
import type { AuthUser } from "../models/auth.model";

import { authenticate } from "../services/auth.service";
import { AppError } from "../utils/app-error";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get("Authorization") ?? "")?.[1];
  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Valid authentication is required");
  }
  res.locals.user = await authenticate(token);
  next();
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
  const user: AuthUser | undefined = res.locals.user;
  if (user?.name !== "Admin") {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Only administrators can delete contacts",
    );
  }
  next();
};
