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
  isLiveContact: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = {
  jenis: "Persepuluhan", picContactId: "7", accountNumber: "123-456 7890",
  bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 2,
};
const STORED = { ...INPUT, accountNumber: "1234567890" };
const PIC = { name: "Sari", mobileNumber: "+6281234567890" };
const SAVED = { id: "1", ...STORED, pic: PIC };
const item = (id: string, jenis: string, sortOrder: number) => ({ ...SAVED, id, jenis, sortOrder });
const CONTACT_NOT_FOUND = { picContactId: "Kontak tidak ditemukan" };

async function fieldsOfFailure(attempt: Promise<unknown>) {
  const error = await attempt.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ValidationError);
  return (error as ValidationError).fields;
}

describe("persembahanService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.insert).mockResolvedValue(SAVED);
    vi.mocked(repository.update).mockResolvedValue(SAVED);
    vi.mocked(repository.isLiveContact).mockResolvedValue(true);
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

  it("keeps an item whose PIC contact is gone, without a PIC (AC-11)", async () => {
    vi.mocked(repository.findAll).mockResolvedValue([{ ...item("1", "Misi", 0), pic: null }]);

    await expect(service.listPublicPersembahans()).resolves.toEqual([{ ...item("1", "Misi", 0), pic: null }]);
  });

  it("stores the account digits and the PIC contact once the contact is live (AC-2, AC-9)", async () => {
    await expect(service.createPersembahan(INPUT)).resolves.toEqual(SAVED);
    expect(repository.isLiveContact).toHaveBeenCalledWith("7");
    expect(repository.insert).toHaveBeenCalledWith(STORED);
  });

  it("answers 400 on create when the PIC contact is missing or deleted (AC-10)", async () => {
    vi.mocked(repository.isLiveContact).mockResolvedValue(false);

    await expect(fieldsOfFailure(service.createPersembahan(INPUT))).resolves.toEqual(CONTACT_NOT_FOUND);
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("answers 400 on update when the PIC contact is missing or deleted (AC-10)", async () => {
    vi.mocked(repository.isLiveContact).mockResolvedValue(false);

    await expect(fieldsOfFailure(service.updatePersembahan("1", INPUT))).resolves.toEqual(CONTACT_NOT_FOUND);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("rejects a malformed PIC contact id before looking it up", async () => {
    await expect(fieldsOfFailure(service.createPersembahan({ ...INPUT, picContactId: "abc" }))).resolves.toEqual(
      CONTACT_NOT_FOUND,
    );
    expect(repository.isLiveContact).not.toHaveBeenCalled();
  });

  it("updates an existing item", async () => {
    await expect(service.updatePersembahan("1", INPUT)).resolves.toEqual(SAVED);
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
