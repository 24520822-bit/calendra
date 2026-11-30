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
