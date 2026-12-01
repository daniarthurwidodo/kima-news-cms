import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAllFlags, updateFlagEnabled } from "./featureFlagRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

describe("featureFlagRepository", () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it("maps rows and skips deleted ones", async () => {
    queryMock.mockResolvedValue({
      rows: [{ key: "contacts", label: "Contacts", description: "d", isEnabled: true, updatedAt: new Date("2026-12-01T01:00:00Z"), updatedBy: null }],
    });
    await expect(findAllFlags()).resolves.toEqual([
      { key: "contacts", label: "Contacts", description: "d", isEnabled: true, updatedAt: "2026-12-01T01:00:00.000Z", updatedBy: null },
    ]);
    expect(queryMock.mock.calls[0][0]).toContain("flags.deleted_at IS NULL");
  });

  it("updates with parameters, stamping the admin and time", async () => {
    queryMock.mockResolvedValue({ rowCount: 1 });
    await expect(updateFlagEnabled({ key: "contacts", isEnabled: false, adminUserId: "7" })).resolves.toBe(true);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(values).toEqual(["contacts", false, "7"]);
  });

  it("reports when no row matched", async () => {
    queryMock.mockResolvedValue({ rowCount: 0 });
    await expect(updateFlagEnabled({ key: "nope", isEnabled: false, adminUserId: "7" })).resolves.toBe(false);
  });
});
