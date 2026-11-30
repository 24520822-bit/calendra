import type { RequestHandler } from "express";
import { z } from "zod";

import type { AuthUser } from "../models/auth.model";
import { nameSchema } from "../schemas/contact.schema";
import { login } from "../services/auth.service";
import { successResponse } from "../utils/api-response";

const loginSchema = z.object({ name: nameSchema });

export const loginUser: RequestHandler = async (req, res) => {
  const { name } = loginSchema.parse(req.body);
  res.json(successResponse(await login(name)));
};

export const getCurrentUser: RequestHandler<
  Record<string, never>,
  unknown,
  unknown,
  unknown,
  { user: AuthUser }
> = (_req, res) => {
  res.json(successResponse(res.locals.user));
};
