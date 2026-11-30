import jwt from "jsonwebtoken";

import { env } from "../config/env";
import { prisma } from "../config/prisma";
import type { AuthUser } from "../models/auth.model";
import { AppError } from "../utils/app-error";

const userSelect = { id: true, name: true } as const;

export async function login(name: string) {
  const user = await prisma.user.findUnique({
    where: { name },
    select: userSelect,
  });
  if (!user) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Unrecognized login name");
  }

  const token = jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(user.id),
    expiresIn: "1d",
  });
  return { user, token };
}

export async function authenticate(token: string): Promise<AuthUser> {
  const unauthorized = new AppError(
    401,
    "UNAUTHORIZED",
    "Valid authentication is required",
  );
  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw unauthorized;
    }
    throw error;
  }

  if (
    typeof payload === "string" ||
    typeof payload.exp !== "number" ||
    !/^[1-9]\d*$/.test(payload.sub ?? "")
  ) {
    throw unauthorized;
  }
  const id = Number(payload.sub);
  if (id > 2_147_483_647) {
    throw unauthorized;
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: userSelect,
  });
  if (!user) {
    throw unauthorized;
  }
  return user;
}
