import { beforeEach, describe, expect, it, vi } from "vitest";
import * as repository from "@/features/renungan/data/renunganRepository";
import { ConflictError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as service from "./renunganService";

vi.mock("@/features/renungan/data/renunganRepository", () => ({
  withDateLock: vi.fn((_date: string, work: (client: unknown) => unknown) => work("tx")),
  findByDate: vi.fn(),
  findByMonth: vi.fn(),
  findDatesInMonth: vi.fn(),
  findById: vi.fn(),
  findIdByDate: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = { date: "2026-12-05", judul: "Kasih", ayat: "Yohanes 3:16", isiAyat: "Isi", deskripsi: "Teks", imageUrl: null };
const ROW = { id: "5", ...INPUT };

describe("renunganService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    // 03:00 on 2 December in Jakarta, still 1 December in UTC.
    vi.setSystemTime(new Date("2026-12-01T20:00:00Z"));
    vi.mocked(repository.findByDate).mockResolvedValue(ROW);
    vi.mocked(repository.findIdByDate).mockResolvedValue(null);
    vi.mocked(repository.findById).mockResolvedValue(ROW);
    vi.mocked(repository.insert).mockResolvedValue(ROW);
    vi.mocked(repository.update).mockResolvedValue(ROW);
    vi.mocked(repository.softDelete).mockResolvedValue(true);
  });

  it("uses the Jakarta date for today", async () => {
    await service.getToday();
    expect(repository.findByDate).toHaveBeenCalledWith("2026-12-02");
  });

  it("answers 404 when there is none today", async () => {
    vi.mocked(repository.findByDate).mockResolvedValue(null);
    await expect(service.getToday()).rejects.toBeInstanceOf(NotFoundError);
  });

  it("never shows a future date to the public", async () => {
    await expect(service.getPublicByDate("2026-12-03")).rejects.toBeInstanceOf(NotFoundError);
    expect(repository.findByDate).not.toHaveBeenCalled();
    await expect(service.getPublicByDate("2026-12-02")).resolves.toEqual(ROW);
  });

  it("rejects a missing or malformed date", async () => {
    await expect(service.getPublicByDate(null)).rejects.toBeInstanceOf(ValidationError);
    await expect(service.getPublicByDate("kemarin")).rejects.toBeInstanceOf(ValidationError);
  });

  it("lists public dates up to today only", async () => {
    await service.listPublicDates("2026-12");
    expect(repository.findDatesInMonth).toHaveBeenCalledWith("2026-12", "2026-12-02");
  });

  it("lets admins see the whole month", async () => {
    await service.listMonth("2026-12");
    expect(repository.findByMonth).toHaveBeenCalledWith("2026-12");
  });

  it("creates inside the date lock", async () => {
    await expect(service.createRenungan(INPUT)).resolves.toEqual(ROW);
    expect(repository.withDateLock).toHaveBeenCalledWith("2026-12-05", expect.any(Function));
    expect(repository.insert).toHaveBeenCalledWith("tx", INPUT);
  });

  it("refuses a second renungan on one date", async () => {
    vi.mocked(repository.findIdByDate).mockResolvedValue("9");
    const error = await service.createRenungan(INPUT).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ConflictError);
    expect((error as ConflictError).fields).toEqual({ date: "Tanggal ini sudah memiliki renungan" });
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("allows saving a renungan on its own date", async () => {
    vi.mocked(repository.findIdByDate).mockResolvedValue("5");
    await expect(service.updateRenungan("5", INPUT)).resolves.toEqual(ROW);
  });

  it("refuses to move onto a taken date", async () => {
    vi.mocked(repository.findIdByDate).mockResolvedValue("9");
    await expect(service.updateRenungan("5", INPUT)).rejects.toBeInstanceOf(ConflictError);
  });

  it("answers 404 before checking the date for an unknown id", async () => {
    vi.mocked(repository.findById).mockResolvedValue(null);
    vi.mocked(repository.findIdByDate).mockResolvedValue("9");
    await expect(service.updateRenungan("404", INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["abc", "-1", "1".repeat(19)])("rejects the id %s", async (id) => {
    await expect(service.deleteRenungan(id)).rejects.toBeInstanceOf(ValidationError);
  });

  it("deletes softly and reports unknown ids", async () => {
    await service.deleteRenungan("5");
    expect(repository.softDelete).toHaveBeenCalledWith("5");
    vi.mocked(repository.softDelete).mockResolvedValue(false);
    await expect(service.deleteRenungan("5")).rejects.toBeInstanceOf(NotFoundError);
  });
});
