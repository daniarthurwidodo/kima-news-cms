import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError, NotFoundError, RateLimitedError, UnauthorizedError, ValidationError } from "./errors";
import { handleRoute, readJsonBody } from "./handleRoute";
import { logger } from "./logger";

vi.mock("./logger", () => ({ logger: { error: vi.fn(), info: vi.fn() } }));

async function run(error: unknown) {
  return handleRoute(async () => {
    throw error;
  })();
}

describe("handleRoute", () => {
  beforeEach(() => {
    vi.mocked(logger.error).mockClear();
  });

  it.each([
    [new ValidationError("Data tidak valid", { judul: "Required" }), 400, "VALIDATION_ERROR"],
    [new UnauthorizedError(), 401, "UNAUTHORIZED"],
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
    expect(logger.error).toHaveBeenCalledOnce();
  });

  it("passes the response through on success", async () => {
    const response = await handleRoute(async () => new Response("fine"))();
    expect(await response.text()).toBe("fine");
  });
});
