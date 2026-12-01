import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findPrayerRequestPage,
  findRecentSubmissionTimes,
  insertPrayerRequest,
  softDeletePrayerRequest,
  updatePrayerRequestStatus,
  withSubmitterLock,
} from "@/features/prayerRequests/data/prayerRequestRepository";
import { submitterHashOf } from "@/features/prayerRequests/lib/submitterHash";
import { NotFoundError, RateLimitedError, ValidationError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import {
  deletePrayerRequest,
  HONEYPOT_ID,
  listPrayerRequests,
  setPrayerRequestStatus,
  submitPrayerRequest,
} from "./prayerRequestService";

vi.mock("@/features/prayerRequests/data/prayerRequestRepository", () => ({
  withSubmitterLock: vi.fn(),
  findRecentSubmissionTimes: vi.fn(),
  insertPrayerRequest: vi.fn(),
  findPrayerRequestPage: vi.fn(),
  updatePrayerRequestStatus: vi.fn(),
  softDeletePrayerRequest: vi.fn(),
}));
vi.mock("@/features/prayerRequests/lib/submitterHash", () => ({ submitterHashOf: vi.fn(() => "h".repeat(64)) }));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn() } }));

const VALID = { judul: "  Kesembuhan  ", deskripsi: " Mohon doa untuk ibu saya " };
const NOW = new Date("2026-12-01T10:00:00Z");
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);
const fakeClient = { query: vi.fn() };
const submit = (body: unknown, ip = "203.0.113.7") => submitPrayerRequest({ rawBody: JSON.stringify(body), ip });

describe("submitPrayerRequest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: NOW });
    vi.mocked(withSubmitterLock).mockImplementation((_hash, work) => work(fakeClient));
    vi.mocked(findRecentSubmissionTimes).mockResolvedValue([]);
    vi.mocked(insertPrayerRequest).mockResolvedValue("12");
  });

  it("stores a trimmed request under the salted hash and returns only the id (AC-1)", async () => {
    await expect(submit(VALID)).resolves.toEqual({ id: "12" });

    expect(submitterHashOf).toHaveBeenCalledWith("203.0.113.7");
    expect(withSubmitterLock).toHaveBeenCalledWith("h".repeat(64), expect.any(Function));
    expect(insertPrayerRequest).toHaveBeenCalledWith(fakeClient, {
      judul: "Kesembuhan",
      deskripsi: "Mohon doa untuk ibu saya",
      submitterHash: "h".repeat(64),
    });
  });

  it("rejects the 6th request in an hour with the seconds until a slot frees (AC-3)", async () => {
    vi.mocked(findRecentSubmissionTimes).mockResolvedValue([50, 40, 30, 20, 10].map(minutesAgo));

    const error = await submit(VALID).catch((caught) => caught);
    expect(error).toBeInstanceOf(RateLimitedError);
    expect(error.retryAfterSeconds).toBe(600);
    expect(error.message).toBe("Terlalu banyak permohonan. Coba lagi nanti.");
    expect(findRecentSubmissionTimes).toHaveBeenCalledWith(fakeClient, "h".repeat(64), 60);
    expect(insertPrayerRequest).not.toHaveBeenCalled();
  });

  it("answers a filled honeypot as a success without storing anything (AC-4)", async () => {
    await expect(submit({ ...VALID, website: "http://spam" })).resolves.toEqual({
      id: HONEYPOT_ID,
    });
    expect(insertPrayerRequest).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...VALID, judul: "   " }, "judul"],
    [{ ...VALID, judul: "j".repeat(151) }, "judul"],
    [{ ...VALID, deskripsi: "d".repeat(1001) }, "deskripsi"],
    [{ judul: "J" }, "deskripsi"],
  ])("rejects %o with a field error on %s (AC-2)", async (input, field) => {
    const error = await submit(input).catch((caught) => caught);
    expect(error).toBeInstanceOf(ValidationError);
    expect(error.fields).toHaveProperty(field);
    expect(insertPrayerRequest).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON with 400 but only after the rate limit", async () => {
    await expect(submitPrayerRequest({ rawBody: "{bad", ip: "1.1.1.1" })).rejects.toBeInstanceOf(ValidationError);

    vi.mocked(findRecentSubmissionTimes).mockResolvedValue([50, 40, 30, 20, 10].map(minutesAgo));
    const error = await submitPrayerRequest({ rawBody: "{bad", ip: "1.1.1.1" }).catch((caught) => caught);
    expect(error).toBeInstanceOf(RateLimitedError);
  });

  it("never logs the text or the IP (AC-5)", async () => {
    await submit(VALID);
    const logged = JSON.stringify([vi.mocked(logger.info).mock.calls, vi.mocked(logger.warn).mock.calls]);
    expect(logged).not.toContain("Kesembuhan");
    expect(logged).not.toContain("ibu saya");
    expect(logged).not.toContain("203.0.113.7");
  });
});

describe("admin operations", () => {
  const item = {
    id: "5",
    judul: "J",
    deskripsi: "D",
    status: "prayed" as const,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T01:00:00.000Z",
  };

  beforeEach(() => vi.clearAllMocks());

  it("lists a page filtered by status with paging meta (AC-6)", async () => {
    vi.mocked(findPrayerRequestPage).mockResolvedValue({ items: [item], total: 21 });
    await expect(listPrayerRequests({ status: "new", page: "2" })).resolves.toEqual({
      items: [item],
      meta: { page: 2, pageSize: 20, total: 21 },
    });
    expect(findPrayerRequestPage).toHaveBeenCalledWith({ status: "new", page: 2, pageSize: 20 });
  });

  it("rejects an unknown status filter", async () => {
    await expect(listPrayerRequests({ status: "done" })).rejects.toBeInstanceOf(ValidationError);
  });

  it("changes the status (AC-7)", async () => {
    vi.mocked(updatePrayerRequestStatus).mockResolvedValue(item);
    await expect(setPrayerRequestStatus("5", { status: "prayed" })).resolves.toEqual(item);
    expect(updatePrayerRequestStatus).toHaveBeenCalledWith("5", "prayed");
  });

  it.each([
    ["5", { status: "done" }, ValidationError],
    ["abc", { status: "new" }, ValidationError],
  ])("rejects id %s with body %o", async (id, body, ErrorType) => {
    await expect(setPrayerRequestStatus(id, body)).rejects.toBeInstanceOf(ErrorType);
    expect(updatePrayerRequestStatus).not.toHaveBeenCalled();
  });

  it("answers 404 for an unknown or deleted request", async () => {
    vi.mocked(updatePrayerRequestStatus).mockResolvedValue(null);
    vi.mocked(softDeletePrayerRequest).mockResolvedValue(false);
    await expect(setPrayerRequestStatus("5", { status: "new" })).rejects.toBeInstanceOf(NotFoundError);
    await expect(deletePrayerRequest("5")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("soft deletes (AC-8)", async () => {
    vi.mocked(softDeletePrayerRequest).mockResolvedValue(true);
    await expect(deletePrayerRequest("5")).resolves.toBeUndefined();
    expect(softDeletePrayerRequest).toHaveBeenCalledWith("5");
  });
});
