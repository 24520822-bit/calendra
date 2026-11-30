import { AppointmentStatus } from "@prisma/client";
import { z } from "zod";

import { databaseId, databaseIdParam } from "./id.schema";

const appointmentStatus = z.enum(AppointmentStatus);
const timestamp = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));

export const appointmentSchema = z
  .object({
    customerId: databaseId,
    staffId: databaseId,
    title: z.string().trim().min(2).max(150),
    startTime: timestamp,
    endTime: timestamp,
    note: z.string().max(1000).nullable().optional(),
  })
  .refine(({ startTime, endTime }) => endTime > startTime, {
    path: ["endTime"],
  });

export const appointmentStatusSchema = z.object({ status: appointmentStatus });

export const appointmentQuerySchema = z
  .object({
    date: z.iso.date().optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    staffId: databaseIdParam.optional(),
    status: appointmentStatus.optional(),
  })
  .refine(({ date, from, to }) => !date || (!from && !to))
  .refine(({ from, to }) => !from || !to || from < to);

export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type AppointmentQuery = z.infer<typeof appointmentQuerySchema>;
