import { describe, expect, it, vi } from "vitest";

import request from "supertest";

import app from "../src/app";

vi.hoisted(() => {
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/calendra_test");
  vi.stubEnv("JWT_SECRET", "test-only-secret-for-app-tests-12345");
});

describe("Calendra API", () => {
  describe("GET /health", () => {
    it("should return a healthy status", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);

      expect(response.body.success).toBe(true);

      expect(response.body.data.service).toBe("Calendra API");

      expect(response.body.data.status).toBe("healthy");

      expect(response.body.data.timestamp).toBeDefined();
    });
  });

  describe("Unknown routes", () => {
    it("should return a standardized 404 error", async () => {
      const response = await request(app).get("/api/v1/unknown");

      expect(response.status).toBe(404);

      expect(response.body).toEqual({
        success: false,
        error: {
          code: "ROUTE_NOT_FOUND",
          message: "The requested endpoint does not exist",
        },
      });
    });
  });

  describe("Invalid JSON", () => {
    it("should return HTTP 400", async () => {
      const response = await request(app)
        .post("/api/v1/unknown")
        .set("Content-Type", "application/json")
        .send('{"invalid":');

      expect(response.status).toBe(400);

      expect(response.body.error.code).toBe("INVALID_JSON");
    });
  });

  describe("Swagger documentation", () => {
    it("should serve Swagger UI", async () => {
      const response = await request(app).get("/api-docs/");

      expect(response.status).toBe(200);

      expect(response.text).toContain("Swagger UI");
    });
  });

  describe("CORS configuration", () => {
    it("should allow the configured frontend origin", async () => {
      const response = await request(app)
        .get("/health")
        .set("Origin", "http://localhost:5173");

      expect(response.headers["access-control-allow-origin"]).toBe(
        "http://localhost:5173",
      );
    });
  });
});
