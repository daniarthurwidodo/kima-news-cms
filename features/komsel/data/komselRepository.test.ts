import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAll, findById, findIdByCode, findPage, insert, softDelete, update, withCodeLock } from "./komselRepository";

const queryMock = vi.fn();
const clientQueryMock = vi.fn();
const releaseMock = vi.fn();
vi.mock("@/shared/data/db", () => ({
  getPool: () => ({ query: queryMock, connect: async () => ({ query: clientQueryMock, release: releaseMock }) }),
}));

const ROW = { id: "1", code: "KS-01", name: "Komsel Barat", pic: "Budi", location: "Jakarta Barat" };
const INPUT = { code: "KS-01", name: "Komsel Barat", pic: "Budi", location: "Jakarta Barat" };
const client = { query: clientQueryMock };

describe("komselRepository", () => {
  beforeEach(() => {
    queryMock.mockReset();
    clientQueryMock.mockReset();
    clientQueryMock.mockResolvedValue({ rows: [] });
  });

  it("lists every live komsel sorted by name", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(findAll()).resolves.toEqual([ROW]);

    const [sql] = queryMock.mock.calls[0];
    expect(sql).toContain("deleted_at IS NULL");
    expect(sql).toContain("ORDER BY name, id");
  });

  it("searches code, name, PIC and location with one parameter", async () => {
    queryMock.mockResolvedValueOnce({ rows: [ROW] }).mockResolvedValueOnce({ rows: [{ total: "1" }] });

    await expect(findPage({ search: "barat", page: 2, pageSize: 20 })).resolves.toEqual({ items: [ROW], total: 1 });

    const [listSql, listValues] = queryMock.mock.calls[0];
    for (const column of ["code", "name", "pic", "location"]) expect(listSql).toContain(`${column} ILIKE $1`);
    expect(listSql).toContain("deleted_at IS NULL");
    expect(listSql).not.toContain("barat");
    expect(listValues).toEqual(["%barat%", 20, 20]);
    expect(queryMock.mock.calls[1][1]).toEqual(["%barat%"]);
  });

  it("passes null without a search and escapes LIKE characters", async () => {
    queryMock.mockResolvedValue({ rows: [{ total: "0" }] });

    await findPage({ page: 1, pageSize: 20 });
    expect(queryMock.mock.calls[0][1]).toEqual([null, 20, 0]);

    await findPage({ search: "%' OR 1=1 --", page: 1, pageSize: 20 });
    expect(queryMock.mock.calls[2][1][0]).toBe("%\\%' OR 1=1 --%");
  });

  it("finds the live row holding a code", async () => {
    clientQueryMock.mockResolvedValue({ rows: [{ id: "3" }] });

    await expect(findIdByCode(client, "KS-01")).resolves.toBe("3");

    const [sql, values] = clientQueryMock.mock.calls[0];
    expect(sql).toContain("deleted_at IS NULL");
    expect(values).toEqual(["KS-01"]);
  });

  it("answers null when no live row holds the code", async () => {
    await expect(findIdByCode(client, "KS-99")).resolves.toBeNull();
  });

  it("finds a live row by id", async () => {
    clientQueryMock.mockResolvedValue({ rows: [ROW] });

    await expect(findById(client, "1")).resolves.toEqual(ROW);
    expect(clientQueryMock.mock.calls[0][0]).toContain("deleted_at IS NULL");
    expect(clientQueryMock.mock.calls[0][1]).toEqual(["1"]);
  });

  it("serialises writes per code inside a transaction", async () => {
    await withCodeLock("KS-01", async () => "done");

    const statements = clientQueryMock.mock.calls.map(([sql]) => sql);
    expect(statements[0]).toBe("BEGIN");
    expect(statements[1]).toContain("pg_advisory_xact_lock");
    expect(clientQueryMock.mock.calls[1][1]).toEqual(["komsel:KS-01"]);
    expect(statements.at(-1)).toBe("COMMIT");
    expect(releaseMock).toHaveBeenCalled();
  });

  it("inserts with parameters", async () => {
    clientQueryMock.mockResolvedValue({ rows: [ROW] });

    await expect(insert(client, INPUT)).resolves.toEqual(ROW);
    expect(clientQueryMock.mock.calls[0][1]).toEqual(["KS-01", "Komsel Barat", "Budi", "Jakarta Barat"]);
  });

  it("updates the live row and its timestamp, or answers null", async () => {
    clientQueryMock.mockResolvedValue({ rows: [ROW] });
    await expect(update(client, "1", INPUT)).resolves.toEqual(ROW);

    const [sql, values] = clientQueryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain("deleted_at IS NULL");
    expect(values).toEqual(["1", "KS-01", "Komsel Barat", "Budi", "Jakarta Barat"]);

    clientQueryMock.mockResolvedValue({ rows: [] });
    await expect(update(client, "404", INPUT)).resolves.toBeNull();
  });

  it("soft deletes a live row", async () => {
    queryMock.mockResolvedValue({ rowCount: 1 });
    await expect(softDelete("1")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");

    queryMock.mockResolvedValue({ rowCount: 0 });
    await expect(softDelete("1")).resolves.toBe(false);
  });
});
