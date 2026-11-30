import { AppointmentStatus, Prisma } from "@prisma/client";

import { prisma } from "../config/prisma";
import { appointmentSelect } from "../models/appointment.model";
import type {
  AppointmentInput,
  AppointmentQuery,
} from "../schemas/appointment.schema";
import { AppError } from "../utils/app-error";

type Appointment = Prisma.AppointmentGetPayload<{
  select: typeof appointmentSelect;
}>;
type AppointmentState = Pick<Appointment, "status" | "startTime">;

const transitions: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

function appointmentNotFound() {
  return new AppError(
    404,
    "APPOINTMENT_NOT_FOUND",
    "Appointment does not exist",
  );
}

function vietnamMidnight(date: string, nextDay = false) {
  // Vietnam business dates use UTC+07:00.
  const midnight = new Date(`${date}T00:00:00+07:00`);
  if (nextDay) {
    midnight.setUTCDate(midnight.getUTCDate() + 1);
  }
  return midnight;
}

export function listAppointments({
  date,
  from,
  to,
  staffId,
  status,
}: AppointmentQuery) {
  const start = date ?? from;
  const end = date ?? to;

  return prisma.appointment.findMany({
    where: {
      staffId,
      status,
      endTime: start ? { gt: vietnamMidnight(start) } : undefined,
      startTime: end ? { lt: vietnamMidnight(end, Boolean(date)) } : undefined,
    },
    select: appointmentSelect,
    orderBy: [{ startTime: "asc" }, { id: "asc" }],
  });
}

export async function getAppointment(id: number) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: appointmentSelect,
  });
  if (!appointment) {
    throw appointmentNotFound();
  }
  return appointment;
}

async function checkReferences(
  tx: Prisma.TransactionClient,
  { customerId, staffId }: AppointmentInput,
) {
  if (
    !(await tx.customer.findUnique({
      where: { id: customerId },
      select: { id: true },
    }))
  ) {
    throw new AppError(404, "CUSTOMER_NOT_FOUND", "Customer does not exist");
  }
  if (
    !(await tx.staff.findUnique({
      where: { id: staffId },
      select: { id: true },
    }))
  ) {
    throw new AppError(404, "STAFF_NOT_FOUND", "Staff member does not exist");
  }
}

function mapWriteError(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientUnknownRequestError &&
    error.message.includes('code: "23P01"') &&
    error.message.includes("appointments_no_staff_overlap")
  ) {
    throw new AppError(
      409,
      "APPOINTMENT_CONFLICT",
      "Staff member already has an overlapping appointment",
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2003") {
      // A reference can disappear after the existence check and before the write.
      const constraint = error.meta?.field_name;
      if (
        typeof constraint === "string" &&
        constraint.includes("appointments_customer_id_fkey")
      ) {
        throw new AppError(
          404,
          "CUSTOMER_NOT_FOUND",
          "Customer does not exist",
        );
      }
      if (
        typeof constraint === "string" &&
        constraint.includes("appointments_staff_id_fkey")
      ) {
        throw new AppError(
          404,
          "STAFF_NOT_FOUND",
          "Staff member does not exist",
        );
      }
    }
    if (error.code === "P2034") {
      throw new AppError(
        409,
        "APPOINTMENT_WRITE_CONFLICT",
        "Another request changed the schedule. Retry the request.",
      );
    }
  }
  throw error;
}

export async function createAppointment(data: AppointmentInput) {
  try {
    return await prisma.$transaction(async (tx) => {
      await checkReferences(tx, data);
      if (data.startTime.getTime() < Date.now()) {
        throw new AppError(
          400,
          "APPOINTMENT_IN_PAST",
          "New appointments cannot start in the past",
        );
      }
      return tx.appointment.create({ data, select: appointmentSelect });
    });
  } catch (error) {
    return mapWriteError(error);
  }
}

async function changeAppointment(
  id: number,
  change: (
    tx: Prisma.TransactionClient,
    current: AppointmentState,
  ) => Promise<Appointment>,
) {
  try {
    return await prisma.$transaction(async (tx) => {
      // Serialize lifecycle checks and writes against the same appointment.
      const [current] = await tx.$queryRaw<AppointmentState[]>`
        SELECT status, start_time AS "startTime" FROM appointments WHERE id = ${id} FOR UPDATE
      `;
      if (!current) {
        throw appointmentNotFound();
      }
      return change(tx, current);
    });
  } catch (error) {
    return mapWriteError(error);
  }
}

export function updateAppointment(id: number, data: AppointmentInput) {
  return changeAppointment(id, async (tx, { status }) => {
    if (transitions[status].length === 0) {
      throw new AppError(
        409,
        "APPOINTMENT_NOT_EDITABLE",
        "Completed and cancelled appointments cannot be edited",
      );
    }
    await checkReferences(tx, data);
    return tx.appointment.update({
      where: { id },
      data,
      select: appointmentSelect,
    });
  });
}

export function transitionAppointment(id: number, status: AppointmentStatus) {
  return changeAppointment(id, async (tx, current) => {
    if (!transitions[current.status].includes(status)) {
      throw new AppError(
        409,
        "INVALID_STATUS_TRANSITION",
        "Appointment cannot transition to the requested status",
      );
    }
    if (status === "completed" && current.startTime.getTime() > Date.now()) {
      throw new AppError(
        409,
        "APPOINTMENT_NOT_STARTED",
        "Appointment cannot be completed before its start time",
      );
    }
    return tx.appointment.update({
      where: { id },
      data: { status },
      select: appointmentSelect,
    });
  });
}
