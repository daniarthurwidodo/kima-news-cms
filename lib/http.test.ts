import { describe, expect, it } from "vitest";
import { created, ERROR_STATUS, fail, noContent, ok, okList, rateLimited, serviceUnavailable } from "./http";

describe("lib/http", () => {
  it("maps error codes to the statuses in the specs README", () => {
    expect(ERROR_STATUS).toEqual({
      VALIDATION_ERROR: 400,
      UNAUTHORIZED: 401,
      FEATURE_DISABLED: 403,
      NOT_FOUND: 404,
      CONFLICT: 409,
      RATE_LIMITED: 429,
      INTERNAL_ERROR: 500,
    });
  });

  it("ok returns 200 with the item under data", async () => {
    const response = ok({ id: "1" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { id: "1" } });
  });

  it("okList puts paging under meta", async () => {
    const meta = { page: 1, pageSize: 20, total: 57 };
    expect(await okList([1], meta).json()).toEqual({ data: [1], meta });
  });

  it("created returns 201", () => {
    expect(created({}).status).toBe(201);
  });

  it("noContent returns 204 with an empty body", async () => {
    const response = noContent();
    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });

  it("serviceUnavailable returns 503 in the success shape", async () => {
    const response = serviceUnavailable({ status: "error" });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ data: { status: "error" } });
  });

  it("fail uses the error envelope and omits absent fields", async () => {
    const response = fail("NOT_FOUND", "Data tidak ditemukan");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "NOT_FOUND", message: "Data tidak ditemukan" } });
  });

  it("rateLimited sets Retry-After", () => {
    const response = rateLimited("Terlalu banyak", 42);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
  });
});
