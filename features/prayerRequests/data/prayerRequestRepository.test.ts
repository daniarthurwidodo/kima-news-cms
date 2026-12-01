import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findPrayerRequestPage,
  findRecentSubmissionTimes,
  insertPrayerRequest,
  softDeletePrayerRequest,
  updatePrayerRequestStatus,
} from "./prayerRequestRepository";

const queryMock = vi.fn();
vi.mock("@/shared/data/db", () => ({ getPool: () => ({ query: queryMock }) }));

const client = { query: queryMock };

describe("prayerRequestRepository", () => {
  beforeEach(() => queryMock.mockReset());

  it("counts recent submissions including soft-deleted rows", async () => {
    queryMock.mockResolvedValue({ rows: [{ created_at: new Date("2026-12-01T01:00:00Z") }] });
    await expect(findRecentSubmissionTimes(client, "hash", 60)).resolves.toHaveLength(1);

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).not.toContain("deleted_at");
    expect(values).toEqual(["hash", 60]);
  });

  it("inserts with the status looked up by code", async () => {
    queryMock.mockResolvedValue({ rows: [{ id: "9" }] });
    const id = await insertPrayerRequest(client, { judul: "J", deskripsi: "D", submitterHash: "h" });

    expect(id).toBe("9");
    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("prayer_request_statuses");
    expect(values).toEqual(["J", "D", "h", "new"]);
  });

  it("lists live rows newest first, filtered by status, with parameters only", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [{ total: "0" }] });
    await expect(findPrayerRequestPage({ status: "prayed", page: 2, pageSize: 20 })).resolves.toEqual({
      items: [],
      total: 0,
    });

    const [listSql, listValues] = queryMock.mock.calls[0];
    expect(listSql).toContain("requests.deleted_at IS NULL");
    expect(listSql).toContain("ORDER BY requests.created_at DESC, requests.id DESC");
    expect(listValues).toEqual(["prayed", 20, 20]);
    expect(queryMock.mock.calls[1][1]).toEqual(["prayed"]);
  });

  it("lists every status when none is given", async () => {
    queryMock.mockResolvedValueOnce({ rows: [] }).mockResolvedValueOnce({ rows: [{ total: "0" }] });
    await findPrayerRequestPage({ page: 1, pageSize: 20 });
    expect(queryMock.mock.calls[0][1]).toEqual([null, 20, 0]);
  });

  it("updates the status and the timestamp of a live row", async () => {
    queryMock.mockResolvedValue({ rows: [], rowCount: 0 });
    await expect(updatePrayerRequestStatus("5", "prayed")).resolves.toBeNull();

    const [sql, values] = queryMock.mock.calls[0];
    expect(sql).toContain("updated_at = now()");
    expect(sql).toContain("deleted_at IS NULL");
    expect(values).toEqual(["5", "prayed"]);
  });

  it("soft deletes a live row", async () => {
    queryMock.mockResolvedValue({ rowCount: 1 });
    await expect(softDeletePrayerRequest("5")).resolves.toBe(true);
    expect(queryMock.mock.calls[0][0]).toContain("SET deleted_at = now(), updated_at = now()");
  });
});
