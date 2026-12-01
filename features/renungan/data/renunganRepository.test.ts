import { beforeEach, describe, expect, it, vi } from "vitest";
import { findByDate, findByMonth, findDatesInMonth, softDelete } from "./renunganRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

describe("renunganRepository", () => {
  beforeEach(() => {
    queryMock.mockReset();
    queryMock.mockResolvedValue({ rows: [], rowCount: 0 });
  });

  it.each([
    ["findByDate", () => findByDate("2026-12-01")],
    ["findByMonth", () => findByMonth("2026-12")],
    ["findDatesInMonth", () => findDatesInMonth("2026-12", "2026-12-01")],
  ])("%s skips deleted rows and keeps dates as text", async (_name, run) => {
    await run();
    const [sql] = queryMock.mock.calls[0];
    expect(sql).toContain("deleted_at IS NULL");
    // node-pg would turn DATE into a local-midnight Date and shift the day.
    expect(sql).toContain("to_char(date, 'YYYY-MM-DD')");
  });

  it("limits public dates to the given day", async () => {
    queryMock.mockResolvedValue({ rows: [{ date: "2026-12-01" }] });
    await expect(findDatesInMonth("2026-12", "2026-12-01")).resolves.toEqual(["2026-12-01"]);
    expect(queryMock.mock.calls[0][1]).toEqual(["2026-12-01", "2026-12-01"]);
  });

  it("reports whether a row was deleted", async () => {
    await expect(softDelete("9")).resolves.toBe(false);
    queryMock.mockResolvedValue({ rowCount: 1 });
    await expect(softDelete("9")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");
  });
});
