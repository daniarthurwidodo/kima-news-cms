import { describe, expect, it, vi } from "vitest";
import { checkHealth } from "@/features/health/services/healthService";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/features/health/services/healthService", () => ({ checkHealth: vi.fn() }));

const TIMESTAMP = "2026-12-01T00:00:00.000Z";

describe("GET /api/v1/health", () => {
  it("returns 200 with the health object under data", async () => {
    vi.mocked(checkHealth).mockResolvedValue({ status: "ok", database: "up", timestamp: TIMESTAMP });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { status: "ok", database: "up", timestamp: TIMESTAMP } });
  });

  it("returns 503 in the same shape when the database is down", async () => {
    vi.mocked(checkHealth).mockResolvedValue({ status: "error", database: "down", timestamp: TIMESTAMP });
    const response = await GET();
    expect(response.status).toBe(503);
    expect((await response.json()).data.database).toBe("down");
  });
});
