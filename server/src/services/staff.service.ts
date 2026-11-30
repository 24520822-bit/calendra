import { z } from "zod";

import { prisma } from "../config/prisma";
import type { contactSchema } from "../schemas/contact.schema";

const staffSelect = { id: true, name: true, phone: true } as const;

export function listStaff() {
  return prisma.staff.findMany({ select: staffSelect, orderBy: { id: "asc" } });
}

export function createStaff(data: z.infer<typeof contactSchema>) {
  return prisma.staff.create({ data, select: staffSelect });
}
