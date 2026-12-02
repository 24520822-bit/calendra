import { z } from "zod";

import { contactSchema, createContactSchema } from "./contact.schema";
import { databaseIdParam, positiveIntegerParam } from "./id.schema";

export const customerIdSchema = databaseIdParam;

export const customerSchema = contactSchema.extend({
  note: z.string().max(1000).nullable().optional(),
});

export const createCustomerSchema = createContactSchema.extend({
  note: customerSchema.shape.note,
});

export const customerQuerySchema = z.object({
  keyword: z.string().trim().default(""),
  page: positiveIntegerParam.optional().transform((page) => page ?? 1),
  limit: positiveIntegerParam.optional().transform((limit) => limit ?? 10),
});

export type CustomerInput = z.infer<typeof customerSchema>;
export type CustomerQuery = z.infer<typeof customerQuerySchema>;
