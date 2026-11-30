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
