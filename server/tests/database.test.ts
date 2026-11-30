import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { prisma } from "../src/config/prisma";
import { env } from "../src/config/env";

let customerId: number;
let staffId: number;

const testName = `Test ${randomUUID()}`;

const startTime = new Date(Date.now() + 24 * 60 * 60 * 1000);

const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

beforeAll(async () => {
  const databaseName = new URL(env.DATABASE_URL).pathname;

  if (databaseName !== "/calendra_test") {
    throw new Error("Database tests require calendra_test");
  }

  await prisma.$connect();

  const customer = await prisma.customer.create({
    data: {
      name: testName,
      phone: "0000000991",
    },
  });

  customerId = customer.id;

  const staff = await prisma.staff.create({
    data: {
      name: testName,
      phone: "0000000992",
    },
  });

  staffId = staff.id;
});

afterAll(async () => {
  try {
    if (staffId !== undefined) {
      await prisma.appointment.deleteMany({
        where: { staffId },
      });

      await prisma.staff.delete({
        where: { id: staffId },
      });
    }

    if (customerId !== undefined) {
      await prisma.customer.delete({
        where: { id: customerId },
      });
    }
  } finally {
    await prisma.$disconnect();
  }
});

describe("Database connection", () => {
  it("should connect to PostgreSQL", async () => {
    const result = await prisma.$queryRaw<
      Array<{ result: number }>
    >`SELECT 1 AS result`;

    expect(result[0].result).toBe(1);
  });
});

describe("Appointment constraints", () => {
  it("should prevent invalid time ranges", async () => {
    await expect(
      prisma.appointment.create({
        data: {
          customerId,
          staffId,
          title: "Invalid appointment",
          startTime,
          endTime: startTime,
        },
      }),
    ).rejects.toThrow(/appointments_valid_time_range/);
  });

  it("should prevent overlapping appointments", async () => {
    await prisma.appointment.create({
      data: {
        customerId,
        staffId,
        title: "Original appointment",
        startTime,
        endTime,
      },
    });

    await expect(
      prisma.appointment.create({
        data: {
          customerId,
          staffId,
          title: "Overlapping appointment",
          startTime,
          endTime,
        },
      }),
    ).rejects.toThrow(/appointments_no_staff_overlap/);
  });

  it("should allow adjacent appointments", async () => {
    const appointment = await prisma.appointment.create({
      data: {
        customerId,
        staffId,
        title: "Adjacent appointment",
        startTime: endTime,
        endTime: new Date(endTime.getTime() + 60 * 60 * 1000),
      },
    });

    expect(appointment.id).toBeGreaterThan(0);
  });

  it("should allow overlapping cancelled appointments", async () => {
    const appointment = await prisma.appointment.create({
      data: {
        customerId,
        staffId,
        title: "Cancelled appointment",
        startTime,
        endTime,
        status: "cancelled",
      },
    });

    expect(appointment.status).toBe("cancelled");
  });

  it("should prevent concurrent overlapping inserts", async () => {
    const concurrentStart = new Date(startTime.getTime() + 24 * 60 * 60 * 1000);

    const concurrentEnd = new Date(concurrentStart.getTime() + 60 * 60 * 1000);

    const createAppointment = (title: string) =>
      prisma.appointment.create({
        data: {
          customerId,
          staffId,
          title,
          startTime: concurrentStart,
          endTime: concurrentEnd,
        },
      });

    const results = await Promise.allSettled([
      createAppointment("Concurrent A"),
      createAppointment("Concurrent B"),
    ]);

    const successful = results.filter(
      (result) => result.status === "fulfilled",
    );

    const failed = results.filter((result) => result.status === "rejected");

    expect(successful).toHaveLength(1);
    expect(failed).toHaveLength(1);

    const rejected = failed[0];

    if (rejected.status === "rejected") {
      expect(String(rejected.reason)).toContain(
        "appointments_no_staff_overlap",
      );
    }
  });
});
