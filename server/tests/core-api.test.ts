import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import app from "../src/app";
import { env } from "../src/config/env";
import { prisma } from "../src/config/prisma";

const name = `Test ${randomUUID().replaceAll("-", "")}`;
const api = request(app);
let userId: number;
let token: string;
let adminToken: string;
let createdAdminId: number | undefined;

beforeAll(async () => {
  if (new URL(env.DATABASE_URL).pathname !== "/calendra_test") {
    throw new Error("API integration tests require calendra_test");
  }
  const user = await prisma.user.create({ data: { name } });
  userId = user.id;

  const response = await api
    .post("/api/v1/auth/login")
    .send({ name: ` ${name} ` });
  expect(response.status).toBe(200);
  expect(response.body).toEqual({
    success: true,
    data: { user: { id: userId, name }, token: expect.any(String) },
  });
  token = response.body.data.token;
  if (!(await prisma.user.findUnique({ where: { name: "Admin" } }))) {
    createdAdminId = (await prisma.user.create({ data: { name: "Admin" } })).id;
  }
  const admin = await api
    .post("/api/v1/auth/login")
    .send({ name: "Admin" })
    .expect(200);
  adminToken = admin.body.data.token;
});

afterAll(async () => {
  try {
    if (userId !== undefined) {
      await prisma.$transaction([
        prisma.appointment.deleteMany({ where: { customer: { name } } }),
        prisma.customer.deleteMany({ where: { name } }),
        prisma.staff.deleteMany({ where: { name } }),
        prisma.user.delete({ where: { id: userId } }),
      ]);
    }
  } finally {
    if (createdAdminId !== undefined) {
      await prisma.user.delete({ where: { id: createdAdminId } });
    }
    await prisma.$disconnect();
  }
});

describe("Demo authentication", () => {
  it("returns the authenticated user", async () => {
    const response = await api
      .get("/api/v1/auth/me")
      .auth(token, { type: "bearer" })
      .expect(200);
    expect(response.body).toEqual({
      success: true,
      data: { id: userId, name },
    });
  });

  it("rejects unknown and invalid login names", async () => {
    await api
      .post("/api/v1/auth/login")
      .send({ name: name.toLowerCase() })
      .expect(401);
    await api.post("/api/v1/auth/login").send({ name: " " }).expect(400);
  });

  it("rejects missing, invalid and expired bearer tokens", async () => {
    await api.get("/api/v1/customers").expect(401);
    await api
      .post("/api/v1/staff")
      .send({ name, phone: "0000000000" })
      .expect(401);
    await api
      .get("/api/v1/auth/me")
      .auth("invalid", { type: "bearer" })
      .expect(401);
    const expired = jwt.sign({}, env.JWT_SECRET, {
      subject: String(userId),
      expiresIn: -1,
    });
    await api
      .get("/api/v1/auth/me")
      .auth(expired, { type: "bearer" })
      .expect(401);
  });
});

describe("Customers and staff", () => {
  it("creates, retrieves, updates and deletes a customer without history", async () => {
    const root = "/api/v1/customers";
    const created = await api
      .post(root)
      .auth(token, { type: "bearer" })
      .send({ name, phone: "0000000123", note: "Demo note" })
      .expect(201);
    const customer = {
      id: created.body.data.id,
      name,
      phone: "0000000123",
      note: "Demo note",
    };
    expect(created.body).toEqual({ success: true, data: customer });

    const path = `${root}/${customer.id}`;
    await api
      .get(path)
      .auth(token, { type: "bearer" })
      .expect(200, { success: true, data: customer });
    await api
      .put(path)
      .auth(token, { type: "bearer" })
      .send({ name, phone: "0000000321", note: null })
      .expect(200, {
        success: true,
        data: { ...customer, phone: "0000000321", note: null },
      });
    await api
      .get(`${path}/appointments`)
      .auth(token, { type: "bearer" })
      .expect(200, { success: true, data: [] });
    await api.delete(path).auth(token, { type: "bearer" }).expect(403);
    await api
      .delete(path)
      .auth(adminToken, { type: "bearer" })
      .expect(200, { success: true, data: { id: customer.id } });
    await api.get(path).auth(token, { type: "bearer" }).expect(404);
    await api
      .get(`${path}/appointments`)
      .auth(token, { type: "bearer" })
      .expect(404);
    await api
      .put(path)
      .auth(token, { type: "bearer" })
      .send({ name, phone: customer.phone })
      .expect(404);
    await api.delete(path).auth(adminToken, { type: "bearer" }).expect(404);
  });

  it("searches case-insensitively by name or normalized phone and paginates", async () => {
    const phone = String(userId).padStart(14, "0");
    const first = await prisma.customer.create({ data: { name, phone } });
    const second = await prisma.customer.create({ data: { name, phone } });
    try {
      const list = (keyword: string, page: number) =>
        api
          .get("/api/v1/customers")
          .query({ keyword, page, limit: 1 })
          .auth(token, { type: "bearer" })
          .expect(200);
      const byName = await list(name.toUpperCase(), 1);
      expect(
        byName.body.data.map((customer: { id: number }) => customer.id),
      ).toEqual([first.id]);
      expect(byName.body.meta).toEqual({
        page: 1,
        limit: 1,
        total: 2,
        totalPages: 2,
      });
      const byPhone = await list(`+${phone.slice(0, 4)}-${phone.slice(4)}`, 2);
      expect(
        byPhone.body.data.map((customer: { id: number }) => customer.id),
      ).toEqual([second.id]);
      expect((await list(name, 3)).body.data).toEqual([]);
      expect((await list(`%${name}`, 1)).body.meta.total).toBe(0);
    } finally {
      await prisma.customer.deleteMany({
        where: { id: { in: [first.id, second.id] } },
      });
    }
  });

  it("lists staff and preserves cancelled appointment history when deletion is attempted", async () => {
    const created = await api
      .post("/api/v1/staff")
      .auth(token, { type: "bearer" })
      .send({ name, phone: "0000000990" })
      .expect(201);
    const staff = { id: created.body.data.id, name, phone: "0000000990" };
    expect(created.body).toEqual({ success: true, data: staff });
    const listed = await api
      .get("/api/v1/staff")
      .auth(token, { type: "bearer" })
      .expect(200);
    expect(listed.body.data).toContainEqual(staff);

    const customer = await prisma.customer.create({
      data: { name, phone: "0000000991" },
    });
    const startTime = new Date(Date.now() + 3_600_000);
    const endTime = new Date(startTime.getTime() + 3_600_000);
    const appointment = await prisma.appointment.create({
      data: {
        customerId: customer.id,
        staffId: staff.id,
        title: "Demo visit",
        startTime,
        endTime,
        status: "cancelled",
      },
    });
    const path = `/api/v1/customers/${customer.id}`;
    const conflict = await api
      .delete(path)
      .auth(adminToken, { type: "bearer" })
      .expect(409);
    expect(conflict.body.error.code).toBe("CUSTOMER_HAS_APPOINTMENTS");
    const staffConflict = await api
      .delete(`/api/v1/staff/${staff.id}`)
      .auth(adminToken, { type: "bearer" })
      .expect(409);
    expect(staffConflict.body.error.code).toBe("STAFF_HAS_APPOINTMENTS");
    await api
      .get(`${path}/appointments`)
      .auth(token, { type: "bearer" })
      .expect(200, {
        success: true,
        data: [
          {
            id: appointment.id,
            customerId: customer.id,
            staffId: staff.id,
            title: "Demo visit",
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            status: "cancelled",
            note: null,
          },
        ],
      });
  });

  it("rejects invalid contact data, IDs and pagination", async () => {
    for (const path of ["/api/v1/customers", "/api/v1/staff"]) {
      await api
        .post(path)
        .auth(token, { type: "bearer" })
        .send({ name: "Nguyễn @ An", phone: "0123456789" })
        .expect(400);
      await api
        .post(path)
        .auth(token, { type: "bearer" })
        .send({ name, phone: "0123-456789" })
        .expect(400);
    }
    await api
      .post("/api/v1/customers")
      .auth(token, { type: "bearer" })
      .send({ name, phone: "0000000990", note: "x".repeat(1001) })
      .expect(400);
    await api
      .post("/api/v1/staff")
      .auth(token, { type: "bearer" })
      .send({ name, phone: "0000000990letters" })
      .expect(400);
    await api
      .get("/api/v1/customers/2147483648")
      .auth(token, { type: "bearer" })
      .expect(400);
    await api
      .get("/api/v1/customers?page=0&limit=2")
      .auth(token, { type: "bearer" })
      .expect(400);
    await api
      .get("/api/v1/customers?page=1&page=2")
      .auth(token, { type: "bearer" })
      .expect(400);
  });
});

it("allows only Admin to delete staff without history", async () => {
  const record = await prisma.staff.create({
    data: { name, phone: "0000000991" },
  });
  const path = `/api/v1/staff/${record.id}`;
  await api.delete(path).expect(401);
  await api.delete(path).auth(token, { type: "bearer" }).expect(403);
  await api
    .delete(path)
    .auth(adminToken, { type: "bearer" })
    .expect(200, {
      success: true,
      data: { id: record.id },
    });
  await api.delete(path).auth(adminToken, { type: "bearer" }).expect(404);
});
