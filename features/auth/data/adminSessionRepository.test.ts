import { describe, expect, it, vi } from "vitest";
import { findActiveByTokenHash } from "./adminSessionRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

describe("findActiveByTokenHash", () => {
  it("excludes expired and logged out sessions with a parameterised query", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(findActiveByTokenHash("hash")).resolves.toBeNull();

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("expires_at > now()");
    expect(sql).toContain("sessions.deleted_at IS NULL");
    expect(sql).toContain("users.deleted_at IS NULL");
    expect(values).toEqual(["hash"]);
  });
});
