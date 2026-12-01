import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as repository from "@/features/persembahan/data/persembahanRepository";
import * as service from "./persembahanService";

vi.mock("@/features/persembahan/data/persembahanRepository", () => ({
  findAll: vi.fn(),
  findPage: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = {
  jenis: "Persepuluhan", pic: "Budi", picPhone: "0812 3456 7890", accountNumber: "123-456 7890",
  bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 2,
};
const STORED = { ...INPUT, picPhone: "+6281234567890", accountNumber: "1234567890" };
const item = (id: string, jenis: string, sortOrder: number) => ({ ...STORED, id, jenis, sortOrder });

describe("persembahanService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.insert).mockResolvedValue({ id: "1", ...STORED });
    vi.mocked(repository.update).mockResolvedValue({ id: "1", ...STORED });
    vi.mocked(repository.softDelete).mockResolvedValue(true);
  });

  it("keeps the repository's display order for the public list (AC-1)", async () => {
    const ordered = [item("2", "Misi", 1), item("3", "Pembangunan", 1), item("1", "Persepuluhan", 2)];
    vi.mocked(repository.findAll).mockResolvedValue(ordered);

    await expect(service.listPublicPersembahans()).resolves.toEqual(ordered);
  });

  it("lists one admin page with its meta", async () => {
    vi.mocked(repository.findPage).mockResolvedValue({ items: [item("1", "Misi", 0)], total: 21 });

    await expect(service.listPersembahans({ page: "2" })).resolves.toEqual({
      items: [item("1", "Misi", 0)],
      meta: { page: 2, pageSize: 20, total: 21 },
    });
    expect(repository.findPage).toHaveBeenCalledWith({ page: 2, pageSize: 20 });
  });

  it("rejects a bad page", async () => {
    await expect(service.listPersembahans({ page: "0" })).rejects.toBeInstanceOf(ValidationError);
    expect(repository.findPage).not.toHaveBeenCalled();
  });

  it("stores the account digits and the +62 phone (AC-2, AC-3)", async () => {
    await service.createPersembahan(INPUT);
    expect(repository.insert).toHaveBeenCalledWith(STORED);
  });

  it.each(["021123", "abc"])("answers 400 with a field error for the PIC phone %s (AC-4)", async (picPhone) => {
    const error = await service.createPersembahan({ ...INPUT, picPhone }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fields).toEqual({ picPhone: "Nomor HP tidak valid" });
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("updates an existing item", async () => {
    await expect(service.updatePersembahan("1", INPUT)).resolves.toEqual({ id: "1", ...STORED });
    expect(repository.update).toHaveBeenCalledWith("1", STORED);
  });

  it("answers NOT_FOUND when updating a deleted id", async () => {
    vi.mocked(repository.update).mockResolvedValue(null);
    await expect(service.updatePersembahan("1", INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("deletes softly and answers NOT_FOUND for a deleted id", async () => {
    await service.deletePersembahan("1");
    expect(repository.softDelete).toHaveBeenCalledWith("1");

    vi.mocked(repository.softDelete).mockResolvedValue(false);
    await expect(service.deletePersembahan("1")).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["abc", "-1", "0"])("rejects the id %s", async (id) => {
    await expect(service.updatePersembahan(id, INPUT)).rejects.toBeInstanceOf(ValidationError);
    await expect(service.deletePersembahan(id)).rejects.toBeInstanceOf(ValidationError);
  });
});
