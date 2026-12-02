import { z } from "zod";

export const nameSchema = z.string().trim().min(2).max(100);
export const phoneSeparators = /[\s().-]/g;

export const contactSchema = z.object({
  name: nameSchema,
  phone: z
    .string()
    .trim()
    .transform((phone) => phone.replace(phoneSeparators, "").replace(/^\+/, ""))
    .pipe(z.string().regex(/^\d{8,15}$/)),
});

export const createContactSchema = z.object({
  name: nameSchema.regex(/^[\p{L}\p{M}\p{Nd} ]+$/u),
  phone: z.string().regex(/^[0-9]{8,15}$/),
});
