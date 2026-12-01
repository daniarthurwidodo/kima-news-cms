import { beforeEach, describe, expect, it, vi } from "vitest";
import { findPage, insert, softDelete, update } from "./resourceRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

const ROW = {
  id: "1", type: "warta", judul: "Warta Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", youtubeVideoId: "abc123XYZ_-",
};
const INPUT = {
  type: "warta" as const, judul: "Warta Natal", tanggal: "2026-12-01", youtubeUrl: "https://youtu.be/abc123XYZ_-",
};

describe("resourceRepository", () => {
  beforeEach(() => queryMock.mockReset());

  it("lists live rows of one type, newest first, with parameters only", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [{ total: "0" }] });

    await expect(findPage({ type: "kotbah", page: 2, pageSize: 20 })).resolves.toEqual({ items: [], total: 0 });

    const [listSql, listValues] = queryMock.mock.calls[0];
    expect(listSql).toContain("resources.deleted_at IS NULL");
    expect(listSql).toContain("types.code = $1");
    expect(listSql).toContain("ORDER BY resources.tanggal DESC, resources.id DESC");
    expect(listValues).toEqual(["kotbah", null, 20, 20]);
    expect(queryMock.mock.calls[1][1]).toEqual(["kotbah", null]);
  });

  it("escapes % and _ in the search text", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [{ total: "0" }] });

    await findPage({ type: "warta", search: "%' OR 1=1 --", page: 1, pageSize: 20 });

    const [, listValues] = queryMock.mock.calls[0];
    expect(listValues[1]).toBe("%\\%' OR 1=1 --%");
  });

  it("returns the card shape with the thumbnail derived from the video id", async () => {
    queryMock.mockResolvedValueOnce({ rows: [ROW] }).mockResolvedValueOnce({ rows: [{ total: "1" }] });

    const { items } = await findPage({ type: "warta", page: 1, pageSize: 20 });

    expect(items[0]).toEqual({
      id: "1", type: "warta", judul: "Warta Natal", tanggal: "2026-12-01",
      youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
    });
  });

  it("inserts with the type looked up by code and the parsed video id", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(insert(INPUT)).resolves.toMatchObject({ id: "1" });

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("resource_types");
    expect(values).toEqual(["warta", "Warta Natal", "2026-12-01", "https://youtu.be/abc123XYZ_-", "abc123XYZ_-"]);
  });

  it("updates the live row and its timestamp", async () => {
    queryMock.mockResolvedValue({ rows: [ROW] });

    await expect(update("1", INPUT)).resolves.toMatchObject({ id: "1" });

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain("deleted_at IS NULL");
    expect(values.at(-1)).toBe("1");
  });

  it("answers null when the row is unknown", async () => {
    queryMock.mockResolvedValue({ rows: [] });
    await expect(update("404", INPUT)).resolves.toBeNull();
  });

  it("soft deletes a live row", async () => {
    queryMock.mockResolvedValue({ rowCount: 1 });

    await expect(softDelete("1")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");
  });
});
