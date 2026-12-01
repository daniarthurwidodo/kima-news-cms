import { beforeEach, describe, expect, it, vi } from "vitest";
import { findProfile, updateProfile } from "./churchProfileRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

const INPUT = {
  name: "Kima", logoUrl: null, address: "Jl. Damai 1", mapsUrl: null, youtubeUrl: null,
  instagramUrl: "https://instagram.com/kima", facebookUrl: null, websiteUrl: null, whatsappNumber: "+6281234567890",
};
const UPDATED_AT = new Date("2026-12-01T01:00:00.000Z");
const ROW = { ...INPUT, updatedAt: UPDATED_AT };
const PROFILE = { ...INPUT, updatedAt: "2026-12-01T01:00:00.000Z" };
const SINGLE_LIVE_ROW = "WHERE deleted_at IS NULL ORDER BY id LIMIT 1";

describe("churchProfileRepository", () => {
  beforeEach(() => queryMock.mockReset());

  it("reads the one live row with updatedAt as ISO text", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(findProfile()).resolves.toEqual(PROFILE);
    expect(queryMock.mock.calls[0][0]).toContain(SINGLE_LIVE_ROW);
  });

  it("answers null when the row is missing", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(findProfile()).resolves.toBeNull();
  });

  it("updates the one live row and its timestamp with parameters only", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(updateProfile(INPUT)).resolves.toEqual(PROFILE);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain(SINGLE_LIVE_ROW);
    expect(values).toEqual([
      "Kima", null, "Jl. Damai 1", null, null, "https://instagram.com/kima", null, null, "+6281234567890",
    ]);
  });

  it("answers null when there is no row to update", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(updateProfile(INPUT)).resolves.toBeNull();
  });
});
