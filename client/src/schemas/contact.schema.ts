import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters.")
  .max(100, "Use 100 characters or fewer.");

export const contactFormSchema = z.object({
  name: nameSchema,
  phone: z
    .string()
    .trim()
    .transform((phone) => phone.replace(/[\s().-]/g, "").replace(/^\+/, ""))
    .pipe(
      z
        .string()
        .regex(/^\d{8,15}$/, "Enter a phone number with 8 to 15 digits."),
    ),
  note: z.string().max(1000, "Use 1,000 characters or fewer.").optional(),
});

export const createContactFormSchema = contactFormSchema.extend({
  name: nameSchema.regex(
    /^[\p{L}\p{M}\p{Nd} ]+$/u,
    "Use only letters, digits and spaces.",
  ),
  phone: z.string().regex(/^[0-9]{8,15}$/, "Use 8 to 15 digits only."),
});
