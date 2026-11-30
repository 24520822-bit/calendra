import { z } from "zod";

import { contactSchema } from "./contact.schema";

const positiveInteger = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(1));

export const customerIdSchema = positiveInteger.pipe(
  z.number().max(2_147_483_647),
);

export const customerSchema = contactSchema.extend({
  note: z.string().max(1000).nullable().optional(),
});

export const customerQuerySchema = z.object({
  keyword: z.string().trim().default(""),
  page: positiveInteger.optional().transform((page) => page ?? 1),
  limit: positiveInteger.optional().transform((limit) => limit ?? 10),
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type CustomerQuery = z.infer<typeof customerQuerySchema>;
