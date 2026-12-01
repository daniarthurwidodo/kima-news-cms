import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { submitPrayerRequest } from "@/features/prayerRequests/services/prayerRequestService";
import { FeatureDisabledError, RateLimitedError, ValidationError } from "@/shared/lib/errors";
import * as routeModule from "./route";

vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/prayerRequests/services/prayerRequestService", () => ({ submitPrayerRequest: vi.fn() }));

const BODY = '{"judul":"Tes","deskripsi":"Mohon doa"}';
const post = (headers: Record<string, string> = {}) =>
  routeModule.POST(new Request("http://test/api/v1/prayer-requests", { method: "POST", body: BODY, headers }));
const failWith = (mock: ReturnType<typeof vi.fn>, error: Error) =>
  mock.mockImplementation(async () => {
    throw error;
  });

describe("POST /api/v1/prayer-requests", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(submitPrayerRequest).mockResolvedValue({ id: "12" });
  });

  it("answers 201 with only the id, passing the raw body and the first forwarded IP", async () => {
    const response = await post({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: { id: "12" } });
    expect(submitPrayerRequest).toHaveBeenCalledWith({ rawBody: BODY, ip: "203.0.113.7" });
  });

  it("answers 403 when the feature is off, before touching the service", async () => {
    failWith(vi.mocked(assertFeatureEnabled), new FeatureDisabledError());
    expect((await post()).status).toBe(403);
    expect(assertFeatureEnabled).toHaveBeenCalledWith("prayer_request");
    expect(submitPrayerRequest).not.toHaveBeenCalled();
  });

  it("answers 429 with Retry-After", async () => {
    failWith(vi.mocked(submitPrayerRequest), new RateLimitedError(600, "Terlalu banyak permohonan. Coba lagi nanti."));
    const response = await post();
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("600");
  });

  it("answers 400 with field errors", async () => {
    failWith(vi.mocked(submitPrayerRequest), new ValidationError(undefined, { judul: "Judul wajib diisi" }));
    const response = await post();
    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({ judul: "Judul wajib diisi" });
  });

  it("exports no GET, so requests can't be read publicly (Next.js answers 405)", () => {
    expect(Object.keys(routeModule)).toEqual(["POST"]);
  });
});
