import { z } from "zod";

export const positiveIntegerParam = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(1));

export const databaseId = z.number().int().min(1).max(2_147_483_647);
export const databaseIdParam = positiveIntegerParam.pipe(databaseId);
