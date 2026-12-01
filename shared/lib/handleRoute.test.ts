import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ConflictError,
  FeatureDisabledError,
  NotFoundError,
  RateLimitedError,
  UnauthorizedError,
  ValidationError,
} from "./errors";
import { handleRoute, readJsonBody } from "./handleRoute";
import { logger } from "./logger";

vi.mock("./logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

async function run(error: unknown) {
  return handleRoute(async () => {
    throw error;
  })();
}

describe("handleRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    [new ValidationError("Data tidak valid", { judul: "Required" }), 400, "VALIDATION_ERROR"],
    [new UnauthorizedError(), 401, "UNAUTHORIZED"],
    [new FeatureDisabledError(), 403, "FEATURE_DISABLED"],
    [new NotFoundError(), 404, "NOT_FOUND"],
    [new ConflictError("Sudah ada", { code: "taken" }), 409, "CONFLICT"],
    [new RateLimitedError(60), 429, "RATE_LIMITED"],
  ])("maps %o to its status", async (error, status, code) => {
    const response = await run(error);
    expect(response.status).toBe(status);
    expect((await response.json()).error.code).toBe(code);
  });

  it("includes field errors", async () => {
    const response = await run(new ValidationError("Data tidak valid", { judul: "Required" }));
    expect((await response.json()).error.fields).toEqual({ judul: "Required" });
  });

  it("returns 400 for a malformed JSON body", async () => {
    const request = new Request("http://test", { method: "POST", body: "{bad json" });
    const response = await handleRoute(async (incoming: Request) => {
      await readJsonBody(incoming);
      return new Response();
    })(request);
    expect(response.status).toBe(400);
    expect((await response.json()).error.message).toBe("Invalid JSON body");
  });

  it("hides unknown errors behind a fixed 500 message and logs them", async () => {
    const response = await run(new Error("password authentication failed"));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server" },
    });
    expect(logger.error).toHaveBeenCalledWith(
      { err: expect.any(Error), requestId: response.headers.get("X-Request-Id") },
      "Unhandled route error",
    );
  });

  it("passes the response through on success", async () => {
    const response = await handleRoute(async () => new Response("fine"))();
    expect(await response.text()).toBe("fine");
  });
});

describe("request logging", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const request = (headers: Record<string, string> = {}) =>
    new Request("http://test/api/v1/things?q=pribadi", { method: "POST", headers });
  const respondWith = (status: number) =>
    handleRoute(async (...[]: [Request]) => new Response(null, { status }));

  it.each([
    [200, "info"],
    [204, "info"],
    [404, "warn"],
    [503, "error"],
  ] as const)("logs a %i response once at level %s without the query string", async (status, level) => {
    const response = await respondWith(status)(request());

    expect(logger[level]).toHaveBeenCalledOnce();
    expect(logger[level]).toHaveBeenCalledWith(
      {
        requestId: response.headers.get("X-Request-Id"),
        method: "POST",
        path: "/api/v1/things",
        status,
        durationMs: expect.any(Number),
      },
      "Request finished",
    );
  });

  it.each([
    [{ "x-vercel-id": "sin1::abc" }, "sin1::abc"],
    [{ "x-request-id": "req-1" }, "req-1"],
  ])("reuses the incoming request id %o", async (headers, requestId) => {
    const response = await respondWith(200)(request(headers));
    expect(response.headers.get("X-Request-Id")).toBe(requestId);
  });

  it("generates a request id otherwise", async () => {
    const response = await respondWith(200)(request());
    expect(response.headers.get("X-Request-Id")).toMatch(/^[0-9a-f-]{36}$/);
  });
});
