import { z } from "zod";

const contactId = z
  .string()
  .regex(/^[1-9]\d*$/, "Choose an option.")
  .refine((id) => Number(id) <= 2_147_483_647, "Choose an option.");
const localTime = z.iso
  .datetime({ local: true, error: "Enter a date and time." })
  .refine((value) => !value.endsWith("Z"), "Enter Vietnam local time.");

export const appointmentFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Enter at least 2 characters.")
      .max(150, "Use 150 characters or fewer."),
    customerId: contactId,
    staffId: contactId,
    startTime: localTime,
    endTime: localTime,
    note: z.string().max(1000, "Use 1,000 characters or fewer."),
  })
  .refine(
    ({ startTime, endTime }) =>
      Date.parse(`${endTime}+07:00`) > Date.parse(`${startTime}+07:00`),
    {
      path: ["endTime"],
      message: "End time must be after start time.",
    },
  );

export type AppointmentFormInput = z.infer<typeof appointmentFormSchema>;
