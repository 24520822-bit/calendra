import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import app from "../src/app";
import { env } from "../src/config/env";
import { prisma } from "../src/config/prisma";

const api = request(app);
const root = "/api/v1/appointments";
const name = `Appointment test ${randomUUID()}`;
const tomorrow = Date.now() + 86_400_000;
let customerId: number;
let staffId: number;
let otherStaffId: number;
let token: string;

beforeAll(async () => {
  if (new URL(env.DATABASE_URL).pathname !== "/calendra_test") {
    throw new Error("Appointment integration tests require calendra_test");
  }

  const phone = "0000000999";
  const [user, customer, staff, otherStaff] = await prisma.$transaction([
    prisma.user.create({ data: { name } }),
    prisma.customer.create({ data: { name, phone } }),
    prisma.staff.create({ data: { name, phone } }),
    prisma.staff.create({ data: { name, phone } }),
  ]);
  customerId = customer.id;
  staffId = staff.id;
  otherStaffId = otherStaff.id;

  const login = await api.post("/api/v1/auth/login").send({ name }).expect(200);
  token = login.body.data.token;
});

afterAll(async () => {
  try {
    if (customerId !== undefined) {
      await prisma.$transaction([
        prisma.appointment.deleteMany({ where: { customerId } }),
        prisma.customer.delete({ where: { id: customerId } }),
        prisma.staff.deleteMany({
          where: { id: { in: [staffId, otherStaffId] } },
        }),
        prisma.user.delete({ where: { name } }),
      ]);
    }
  } finally {
    await prisma.$disconnect();
  }
});

function appointment(hour: number, employeeId = staffId) {
  const start = tomorrow + hour * 3_600_000;
  return {
    customerId,
    staffId: employeeId,
    title: "Synthetic appointment",
    startTime: new Date(start).toISOString(),
    endTime: new Date(start + 3_600_000).toISOString(),
  };
}

function create(data: ReturnType<typeof appointment>) {
  return api.post(root).auth(token, { type: "bearer" }).send(data);
}

function setStatus(id: number, status: string) {
  return api
    .patch(`${root}/${id}/status`)
    .auth(token, { type: "bearer" })
    .send({ status });
}

describe("Appointment API", () => {
  it("requires authentication and serves the appointment contract in Swagger", async () => {
    await api.get(root).expect(401);
    await api.post(root).send(appointment(0)).expect(401);
    const swagger = await api.get("/api-docs/swagger-ui-init.js").expect(200);
    expect(swagger.text).toContain('"/appointments/{id}/status"');
    expect(swagger.text).toContain("APPOINTMENT_CONFLICT");
  });

  it("creates and fetches appointments in UTC and validates inputs and references", async () => {
    const data = appointment(0);
    const withOffset = new Date(Date.parse(data.startTime) + 7 * 3_600_000)
      .toISOString()
      .replace("Z", "+07:00");
    const response = await create({ ...data, startTime: withOffset }).expect(
      201,
    );
    const expected = {
      ...data,
      id: response.body.data.id,
      status: "pending",
      note: null,
    };
    expect(response.body).toEqual({ success: true, data: expected });
    await api
      .get(`${root}/${expected.id}`)
      .auth(token, { type: "bearer" })
      .expect(200, { success: true, data: expected });
    await api
      .get(`${root}/2147483647`)
      .auth(token, { type: "bearer" })
      .expect(404);
    await api.get(`${root}/-1`).auth(token, { type: "bearer" }).expect(400);

    await create({ ...data, endTime: data.startTime }).expect(400);
    await create({
      ...data,
      startTime: data.startTime.replace("Z", ""),
    }).expect(400);
    await create({
      ...data,
      startTime: "2000-01-01T00:00:00Z",
      endTime: "2000-01-01T01:00:00Z",
    }).expect(400);
    const missingCustomer = await create({
      ...data,
      customerId: 2_147_483_647,
    }).expect(404);
    expect(missingCustomer.body.error.code).toBe("CUSTOMER_NOT_FOUND");
    const missingStaff = await create({
      ...data,
      staffId: 2_147_483_647,
    }).expect(404);
    expect(missingStaff.body.error.code).toBe("STAFF_NOT_FOUND");
  });

  it("handles overlap, adjacency, edits and cancellation without losing history", async () => {
    const data = appointment(10);
    const first = await create(data).expect(201);
    const id = first.body.data.id;
    const collision = await create(data).expect(409);
    expect(collision.body.error.code).toBe("APPOINTMENT_CONFLICT");
    await create(appointment(10, otherStaffId)).expect(201);
    await create(appointment(11)).expect(201);

    const edit = (input: ReturnType<typeof appointment>) =>
      api.put(`${root}/${id}`).auth(token, { type: "bearer" }).send(input);
    const updated = await edit({
      ...data,
      title: "Updated appointment",
    }).expect(200);
    expect(updated.body.data.title).toBe("Updated appointment");
    const overlap = await edit(appointment(11)).expect(409);
    expect(overlap.body.error.code).toBe("APPOINTMENT_CONFLICT");

    const cancelled = await api
      .delete(`${root}/${id}`)
      .auth(token, { type: "bearer" })
      .expect(200);
    expect(cancelled.body.data.status).toBe("cancelled");
    await edit(data).expect(409);
    await create(data).expect(201);
    const history = await api
      .get(`/api/v1/customers/${customerId}/appointments`)
      .auth(token, { type: "bearer" })
      .expect(200);
    expect(history.body.data).toContainEqual(cancelled.body.data);
  });

  it("enforces status transitions and blocks completion before the start", async () => {
    const booked = await create(appointment(20)).expect(201);
    const id = booked.body.data.id;
    await setStatus(id, "completed").expect(409);
    await setStatus(id, "unknown").expect(400);
    await setStatus(id, "confirmed").expect(200);
    const early = await setStatus(id, "completed").expect(409);
    expect(early.body.error.code).toBe("APPOINTMENT_NOT_STARTED");

    const pastData = {
      ...appointment(20),
      startTime: new Date(Date.now() - 7_200_000),
      endTime: new Date(Date.now() - 3_600_000),
      status: "confirmed" as const,
    };
    const past = await prisma.appointment.create({ data: pastData });
    const completed = await setStatus(past.id, "completed").expect(200);
    expect(completed.body.data.status).toBe("completed");
    await api
      .put(`${root}/${past.id}`)
      .auth(token, { type: "bearer" })
      .send(appointment(22))
      .expect(409);
    await api
      .delete(`${root}/${past.id}`)
      .auth(token, { type: "bearer" })
      .expect(409);
  });

  it("lists Vietnam business dates by overlap, staff and status", async () => {
    const date = "2030-06-15";
    const fixture = (
      startTime: string,
      endTime: string,
      employee: number,
      status: "confirmed" | "cancelled" = "confirmed",
    ) =>
      prisma.appointment.create({
        data: {
          ...appointment(0, employee),
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          status,
        },
      });

    await fixture("2030-06-14T16:00:00Z", "2030-06-14T17:00:00Z", staffId);
    const crossing = await fixture(
      "2030-06-14T17:00:00Z",
      "2030-06-14T18:00:00Z",
      staffId,
    );
    const overlaps = await fixture(
      "2030-06-15T16:30:00Z",
      "2030-06-15T17:30:00Z",
      staffId,
    );
    await fixture("2030-06-15T18:00:00Z", "2030-06-15T19:00:00Z", staffId);
    await fixture(
      "2030-06-15T08:00:00Z",
      "2030-06-15T09:00:00Z",
      staffId,
      "cancelled",
    );
    await fixture("2030-06-15T16:30:00Z", "2030-06-15T17:30:00Z", otherStaffId);

    const list = (query: Record<string, string | number>) =>
      api.get(root).auth(token, { type: "bearer" }).query(query);
    const byDay = await list({ date, staffId, status: "confirmed" }).expect(
      200,
    );
    const byRange = await list({
      from: date,
      to: "2030-06-16",
      staffId,
      status: "confirmed",
    }).expect(200);
    expect(byDay.body.data.map(({ id }: { id: number }) => id)).toEqual([
      crossing.id,
      overlaps.id,
    ]);
    expect(byRange.body).toEqual(byDay.body);
    await list({ date: "2030-02-30" }).expect(400);
    await list({ from: date, to: date }).expect(400);
    await list({ date, from: date }).expect(400);
  });

  it("allows only one of two concurrent overlapping bookings", async () => {
    const data = appointment(30);
    const responses = await Promise.all([create(data), create(data)]);
    expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(
      responses.find(({ status }) => status === 409)?.body.error.code,
    ).toBe("APPOINTMENT_CONFLICT");
    const count = await prisma.appointment.count({
      where: { staffId, startTime: new Date(data.startTime) },
    });
    expect(count).toBe(1);
  });

  it("serializes simultaneous status changes against the same appointment", async () => {
    const booked = await create(appointment(40)).expect(201);
    const id = booked.body.data.id;
    const results = await Promise.all([
      setStatus(id, "confirmed"),
      setStatus(id, "confirmed"),
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([200, 409]);
  });
});
