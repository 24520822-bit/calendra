import { Prisma } from "@prisma/client";
import type { z } from "zod";

import { prisma } from "../config/prisma";
import type { createContactSchema } from "../schemas/contact.schema";
import { AppError } from "../utils/app-error";

const staffSelect = { id: true, name: true, phone: true } as const;

export function listStaff() {
  return prisma.staff.findMany({ select: staffSelect, orderBy: { id: "asc" } });
}

export function createStaff(data: z.infer<typeof createContactSchema>) {
  return prisma.staff.create({ data, select: staffSelect });
}

export async function deleteStaff(id: number) {
  let deleted: { id: number } | undefined;
  try {
    [deleted] = await prisma.$queryRaw<{ id: number }[]>`
      DELETE FROM staff WHERE id = ${id} RETURNING id
    `;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2010" &&
      (error.meta?.code === "23001" || error.meta?.code === "23503")
    ) {
      throw new AppError(
        409,
        "STAFF_HAS_APPOINTMENTS",
        "Staff member has appointment history",
      );
    }
    throw error;
  }
  if (!deleted) {
    throw new AppError(404, "STAFF_NOT_FOUND", "Staff member does not exist");
  }
  return deleted;
}
