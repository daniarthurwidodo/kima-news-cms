import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAll, findPage, insert, softDelete, update } from "./persembahanRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

const INPUT = {
  jenis: "Persepuluhan", pic: "Budi", picPhone: "+6281234567890", accountNumber: "1234567890",
  bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 1,
};
const ROW = { id: "1", ...INPUT };
const DISPLAY_ORDER = "ORDER BY sort_order, jenis, id";

describe("persembahanRepository", () => {
  beforeEach(() => queryMock.mockReset());

  it("lists every live row by sort order, then jenis", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(findAll()).resolves.toEqual([ROW]);

    const [sql] = queryMock.mock.calls[0];
    expect(sql).toContain("deleted_at IS NULL");
    expect(sql).toContain(DISPLAY_ORDER);
    expect(sql).not.toContain("*");
  });

  it("pages live rows in the same order", async () => {
    queryMock.mockResolvedValueOnce({ rows: [ROW] }).mockResolvedValueOnce({ rows: [{ total: "21" }] });

    await expect(findPage({ page: 2, pageSize: 20 })).resolves.toEqual({ items: [ROW], total: 21 });

    const [listSql, listValues] = queryMock.mock.calls[0];
    expect(listSql).toContain(DISPLAY_ORDER);
    expect(listValues).toEqual([20, 20]);
    expect(queryMock.mock.calls[1][0]).toContain("deleted_at IS NULL");
  });

  it("inserts with parameters only", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(insert(INPUT)).resolves.toEqual(ROW);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("INSERT INTO persembahans");
    expect(values).toEqual(["Persepuluhan", "Budi", "+6281234567890", "1234567890", "BCA", "GKI Kima", 1]);
  });

  it("updates the live row and its timestamp", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(update("1", INPUT)).resolves.toEqual(ROW);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain("deleted_at IS NULL");
    expect(values.at(-1)).toBe("1");
  });

  it("answers null when the row to update is unknown or deleted", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(update("404", INPUT)).resolves.toBeNull();
  });

  it("soft deletes a live row and reports unknown ids", async () => {
    queryMock.mockResolvedValueOnce({ rowCount: 1 }).mockResolvedValueOnce({ rowCount: 0 });

    await expect(softDelete("1")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");
    await expect(softDelete("1")).resolves.toBe(false);
  });
});
