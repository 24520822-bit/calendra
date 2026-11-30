import { Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { phoneSeparators } from "../schemas/contact.schema";
import type { CustomerInput, CustomerQuery } from "../schemas/customer.schema";
import { AppError } from "../utils/app-error";

const customerSelect = {
  id: true,
  name: true,
  phone: true,
  note: true,
} as const;
const appointmentSelect = {
  id: true,
  customerId: true,
  staffId: true,
  title: true,
  startTime: true,
  endTime: true,
  status: true,
  note: true,
} as const;

function customerNotFound() {
  return new AppError(404, "CUSTOMER_NOT_FOUND", "Customer does not exist");
}

export async function listCustomers({ keyword, page, limit }: CustomerQuery) {
  // Prisma passes contains to LIKE/ILIKE. Escape wildcard characters for literal search.
  const name = keyword.replace(/[\\%_]/g, "\\$&");
  const phone = keyword.replace(phoneSeparators, "").replace(/^\+/, "");
  const where: Prisma.CustomerWhereInput = keyword
    ? {
        OR: [
          { name: { contains: name, mode: "insensitive" } },
          ...(/^\d+$/.test(phone) ? [{ phone: { contains: phone } }] : []),
        ],
      }
    : {};

  return prisma.$transaction(
    async (tx) => {
      const total = await tx.customer.count({ where });
      const totalPages = Math.ceil(total / limit);
      const customers =
        page > totalPages
          ? []
          : await tx.customer.findMany({
              where,
              select: customerSelect,
              orderBy: { id: "asc" },
              skip: (page - 1) * limit,
              take: Math.min(limit, total),
            });

      return { customers, meta: { page, limit, total, totalPages } };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
  );
}

export function createCustomer(data: CustomerInput) {
  return prisma.customer.create({ data, select: customerSelect });
}

export async function getCustomer(id: number) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: customerSelect,
  });
  if (!customer) {
    throw customerNotFound();
  }
  return customer;
}

export async function updateCustomer(id: number, data: CustomerInput) {
  try {
    return await prisma.customer.update({
      where: { id },
      data,
      select: customerSelect,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw customerNotFound();
    }
    throw error;
  }
}

export async function deleteCustomer(id: number) {
  let deleted: { id: number } | undefined;
  try {
    // Raw SQL exposes the PostgreSQL RESTRICT error as a structured SQLSTATE.
    [deleted] = await prisma.$queryRaw<{ id: number }[]>`
      DELETE FROM customers WHERE id = ${id} RETURNING id
    `;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2010" &&
      (error.meta?.code === "23001" || error.meta?.code === "23503")
    ) {
      throw new AppError(
        409,
        "CUSTOMER_HAS_APPOINTMENTS",
        "Customer has appointment history",
      );
    }
    throw error;
  }
  if (!deleted) {
    throw customerNotFound();
  }
  return deleted;
}

export async function listCustomerAppointments(id: number) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      appointments: {
        select: appointmentSelect,
        orderBy: [{ startTime: "desc" }, { id: "desc" }],
      },
    },
  });
  if (!customer) {
    throw customerNotFound();
  }
  return customer.appointments;
}
