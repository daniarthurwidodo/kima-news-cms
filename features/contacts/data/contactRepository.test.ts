import { beforeEach, describe, expect, it, vi } from "vitest";
import { findListedSorted, findOptions, findPage, insert, softDelete, update } from "./contactRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

const ROW = {
  id: "1", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 0, isListed: true, photoUrl: null,
};
const INPUT = {
  name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 0, isListed: false, photoUrl: "/uploads/a.png",
};
const OPTION = { id: "1", name: "Budi", role: "Gembala" };
const SORTED = "ORDER BY sort_order, name, id";

describe("contactRepository", () => {
  beforeEach(() => queryMock.mockReset());

  it("lists every live, listed contact by sort order, then name, without the listed flag (AC-8)", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(findListedSorted()).resolves.toEqual([ROW]);

    const [sql] = queryMock.mock.calls[0];
    expect(sql).toContain("deleted_at IS NULL");
    expect(sql).toContain("is_listed = true");
    expect(sql).not.toContain('"isListed"');
    expect(sql).toContain('photo_url AS "photoUrl"');
    expect(sql).toContain(SORTED);
  });

  it("lists options from every live contact, listed or not, by name (AC-9)", async () => {
    queryMock.mockResolvedValue({ rows: [OPTION] });

    await expect(findOptions()).resolves.toEqual([OPTION]);

    const [sql] = queryMock.mock.calls[0];
    expect(sql).toContain("SELECT id, name, role FROM contacts");
    expect(sql).toContain("deleted_at IS NULL");
    expect(sql).not.toContain("is_listed");
    expect(sql).toContain("ORDER BY name, id");
    expect(sql).not.toContain("LIMIT");
  });

  it("returns the listed flag in the admin page", async () => {
    queryMock.mockResolvedValueOnce({ rows: [ROW] }).mockResolvedValueOnce({ rows: [{ total: "1" }] });

    await findPage({ page: 1, pageSize: 20 });

    expect(queryMock.mock.calls[0][0]).toContain('is_listed AS "isListed"');
  });

  it("pages live rows in the same order with parameters only", async () => {
    queryMock.mockResolvedValueOnce({ rows: [ROW] }).mockResolvedValueOnce({ rows: [{ total: "21" }] });

    await expect(findPage({ page: 2, pageSize: 20 })).resolves.toEqual({ items: [ROW], total: 21 });

    const [listSql, listValues] = queryMock.mock.calls[0];
    expect(listSql).toContain("deleted_at IS NULL");
    expect(listSql).toContain(SORTED);
    expect(listValues).toEqual([null, 20, 20]);
    expect(queryMock.mock.calls[1][1]).toEqual([null]);
  });

  it("searches name and role with escaped text", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [{ total: "0" }] });

    await findPage({ search: "50%_", page: 1, pageSize: 20 });

    const [listSql, listValues] = queryMock.mock.calls[0];
    expect(listSql).toContain("name ILIKE $1 OR role ILIKE $1");
    expect(listValues[0]).toBe("%50\\%\\_%");
  });

  it("inserts the given values", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(insert(INPUT)).resolves.toEqual(ROW);
    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("is_listed, photo_url");
    expect(values).toEqual(["Budi", "Gembala", "+6281234567890", 0, false, "/uploads/a.png"]);
  });

  it("updates the live row and its timestamp", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(update("1", INPUT)).resolves.toEqual(ROW);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain("is_listed = $5, photo_url = $6");
    expect(sql).toContain("deleted_at IS NULL");
    expect(values).toEqual(["Budi", "Gembala", "+6281234567890", 0, false, "/uploads/a.png", "1"]);
  });

  it("answers null when the row to update is unknown", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(update("404", INPUT)).resolves.toBeNull();
  });

  it("soft deletes a live row", async () => {
    queryMock.mockResolvedValue({ rowCount: 1 });

    await expect(softDelete("1")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");

    queryMock.mockResolvedValue({ rowCount: 0 });
    await expect(softDelete("1")).resolves.toBe(false);
  });
});
