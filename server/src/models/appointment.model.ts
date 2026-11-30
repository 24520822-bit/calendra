import type { Prisma } from "@prisma/client";

export const appointmentSelect = {
  id: true,
  customerId: true,
  staffId: true,
  title: true,
  startTime: true,
  endTime: true,
  status: true,
  note: true,
} satisfies Prisma.AppointmentSelect;
