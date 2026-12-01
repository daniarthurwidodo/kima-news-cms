import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as repository from "./../data/komselRepository";
import * as service from "./komselService";

vi.mock("@/features/komsel/data/komselRepository", () => ({
  withCodeLock: vi.fn(),
  findAll: vi.fn(),
  findPage: vi.fn(),
  findById: vi.fn(),
  findIdByCode: vi.fn(),
  isLiveContact: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = { code: "KS-01", name: "Komsel Barat", picContactId: "7", location: "Jakarta Barat" };
const ROW = { ...INPUT, id: "1", pic: { name: "Budi", mobileNumber: "+6281234567890" } };
const NO_PIC_ROW = { ...ROW, picContactId: null, pic: null };
const CONTACT_NOT_FOUND = { picContactId: "Kontak tidak ditemukan" };
const CLIENT = { query: vi.fn() };
const CODE_TAKEN = { code: "Kode sudah dipakai" };

const errorOf = (promise: Promise<unknown>) => promise.catch((caught: unknown) => caught);

describe("komselService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.withCodeLock).mockImplementation(async (_code, work) => work(CLIENT));
    vi.mocked(repository.findAll).mockResolvedValue([ROW]);
    vi.mocked(repository.findPage).mockResolvedValue({ items: [ROW], total: 21 });
    vi.mocked(repository.findById).mockResolvedValue(ROW);
    vi.mocked(repository.findIdByCode).mockResolvedValue(null);
    vi.mocked(repository.isLiveContact).mockResolvedValue(true);
    vi.mocked(repository.insert).mockResolvedValue(ROW);
    vi.mocked(repository.update).mockResolvedValue(ROW);
    vi.mocked(repository.softDelete).mockResolvedValue(true);
  });

  it("lists every live komsel for the client", async () => {
    await expect(service.listPublicKomsels()).resolves.toEqual([ROW]);
  });

  it("keeps a komsel whose PIC contact was deleted, without a PIC (AC-11)", async () => {
    vi.mocked(repository.findAll).mockResolvedValue([NO_PIC_ROW]);

    await expect(service.listPublicKomsels()).resolves.toEqual([NO_PIC_ROW]);
  });

  it("lists a searched page with its meta", async () => {
    await expect(service.listKomsels({ q: "barat", page: "2" })).resolves.toEqual({
      items: [ROW],
      meta: { page: 2, pageSize: 20, total: 21 },
    });
    expect(repository.findPage).toHaveBeenCalledWith({ search: "barat", page: 2, pageSize: 20 });
  });

  it("rejects a bad page", async () => {
    await expect(service.listKomsels({ page: "0" })).rejects.toBeInstanceOf(ValidationError);
  });

  it("stores the code trimmed and uppercased (AC-2)", async () => {
    await service.createKomsel({ ...INPUT, code: "  ks-01  " });

    expect(repository.withCodeLock).toHaveBeenCalledWith("KS-01", expect.any(Function));
    expect(repository.insert).toHaveBeenCalledWith(CLIENT, INPUT);
  });

  it("answers 409 on the code field when a live row holds the code (AC-3)", async () => {
    vi.mocked(repository.findIdByCode).mockResolvedValue("2");

    const error = await errorOf(service.createKomsel(INPUT));

    expect(error).toBeInstanceOf(ConflictError);
    expect((error as ConflictError).fields).toEqual(CODE_TAKEN);
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("reuses the code of a deleted row, as the lookup sees live rows only (AC-4)", async () => {
    await expect(service.createKomsel(INPUT)).resolves.toEqual(ROW);
    expect(repository.findIdByCode).toHaveBeenCalledWith(CLIENT, "KS-01");
  });

  it("checks the PIC contact inside the code lock", async () => {
    await service.createKomsel(INPUT);

    expect(repository.isLiveContact).toHaveBeenCalledWith(CLIENT, "7");
  });

  it("answers 400 on the PIC field when the contact is missing or deleted (AC-10)", async () => {
    vi.mocked(repository.isLiveContact).mockResolvedValue(false);

    for (const save of [() => service.createKomsel(INPUT), () => service.updateKomsel("1", INPUT)]) {
      const error = await errorOf(save());
      expect(error).toBeInstanceOf(ValidationError);
      expect((error as ValidationError).fields).toEqual(CONTACT_NOT_FOUND);
    }
    expect(repository.insert).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...INPUT, picContactId: "abc" }, CONTACT_NOT_FOUND],
    [{ ...INPUT, picContactId: "0" }, CONTACT_NOT_FOUND],
    [{ ...INPUT, picContactId: "" }, { picContactId: "Pilih PIC" }],
    [{ ...INPUT, picContactId: undefined }, { picContactId: "Pilih PIC" }],
  ])("answers 400 on the PIC field for %o before any query", async (input, fields) => {
    const error = await errorOf(service.createKomsel(input));

    expect((error as ValidationError).fields).toEqual(fields);
    expect(repository.isLiveContact).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...INPUT, name: "  " }, "name"],
    [{ ...INPUT, code: "KS 01" }, "code"],
    [{ ...INPUT, code: "K".repeat(21) }, "code"],
    [{ ...INPUT, location: undefined }, "location"],
  ])("answers 400 with a field error for %o (AC-5)", async (input, field) => {
    const error = await errorOf(service.createKomsel(input));

    expect(error).toBeInstanceOf(ValidationError);
    expect(Object.keys((error as ValidationError).fields ?? {})).toEqual([field]);
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it("keeps its own code on update", async () => {
    vi.mocked(repository.findIdByCode).mockResolvedValue("1");

    await expect(service.updateKomsel("1", INPUT)).resolves.toEqual(ROW);
    expect(repository.update).toHaveBeenCalledWith(CLIENT, "1", INPUT);
  });

  it("answers 409 when renaming to a code another row holds (AC-3)", async () => {
    vi.mocked(repository.findIdByCode).mockResolvedValue("2");

    const error = await errorOf(service.updateKomsel("1", INPUT));

    expect(error).toBeInstanceOf(ConflictError);
    expect((error as ConflictError).fields).toEqual(CODE_TAKEN);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it("answers 404 before 409 when the row to update is gone", async () => {
    vi.mocked(repository.findById).mockResolvedValue(null);
    vi.mocked(repository.findIdByCode).mockResolvedValue("2");

    await expect(service.updateKomsel("1", INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["abc", "-1", "0"])("rejects the id %s", async (id) => {
    await expect(service.updateKomsel(id, INPUT)).rejects.toBeInstanceOf(ValidationError);
    await expect(service.deleteKomsel(id)).rejects.toBeInstanceOf(ValidationError);
  });

  it("deletes softly and reports unknown ids", async () => {
    await service.deleteKomsel("1");
    expect(repository.softDelete).toHaveBeenCalledWith("1");

    vi.mocked(repository.softDelete).mockResolvedValue(false);
    await expect(service.deleteKomsel("1")).rejects.toBeInstanceOf(NotFoundError);
  });
});
