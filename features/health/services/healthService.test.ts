import { beforeEach, describe, expect, it, vi } from "vitest";
import { pingDatabase } from "@/features/health/data/healthRepository";
import { checkHealth } from "./healthService";

vi.mock("@/features/health/data/healthRepository", () => ({ pingDatabase: vi.fn() }));
vi.mock("@/shared/lib/logger", () => ({ logger: { error: vi.fn() } }));

describe("checkHealth", () => {
  beforeEach(() => {
    vi.mocked(pingDatabase).mockReset();
  });

  it("reports ok when the database responds", async () => {
    vi.mocked(pingDatabase).mockResolvedValue();
    const health = await checkHealth();
    expect(health.status).toBe("ok");
    expect(health.database).toBe("up");
    expect(Number.isNaN(Date.parse(health.timestamp))).toBe(false);
  });

  it("reports error when the database is unreachable", async () => {
    vi.mocked(pingDatabase).mockImplementation(async () => {
      throw new Error("connection refused");
    });
    const health = await checkHealth();
    expect(health.status).toBe("error");
    expect(health.database).toBe("down");
  });
});
