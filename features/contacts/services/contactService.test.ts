import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as repository from "@/features/contacts/data/contactRepository";
import * as service from "./contactService";

vi.mock("@/features/contacts/data/contactRepository", () => ({
  findAllSorted: vi.fn(),
  findPage: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = { name: " Budi ", role: " Gembala ", mobileNumber: "0812-3456-7890", sortOrder: 1 };
const STORED = { name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 1 };
const ROW = { id: "1", ...STORED };

async function fieldsOf(promise: Promise<unknown>) {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ValidationError);
  return (error as ValidationError).fields;
}

describe("contactService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.findAllSorted).mockResolvedValue([ROW]);
    vi.mocked(repository.findPage).mockResolvedValue({ items: [ROW], total: 21 });
    vi.mocked(repository.insert).mockResolvedValue(ROW);
    vi.mocked(repository.update).mockResolvedValue(ROW);
    vi.mocked(repository.softDelete).mockResolvedValue(true);
  });

  it("lists public contacts in the repository's sort order (AC-1)", async () => {
    const ordered = [
      { ...ROW, id: "2", name: "Ani", sortOrder: 0 },
      { ...ROW, id: "3", name: "Citra", sortOrder: 0 },
      { ...ROW, id: "1", name: "Andi", sortOrder: 1 },
    ];
    vi.mocked(repository.findAllSorted).mockResolvedValue(ordered);

    await expect(service.listPublicContacts()).resolves.toEqual(ordered);
  });

  it("lists a page with its meta and search text", async () => {
    await expect(service.listContacts({ q: "gembala", page: "2" })).resolves.toEqual({
      items: [ROW],
      meta: { page: 2, pageSize: 20, total: 21 },
    });
    expect(repository.findPage).toHaveBeenCalledWith({ search: "gembala", page: 2, pageSize: 20 });
  });

  it("rejects a bad page query", async () => {
    await expect(service.listContacts({ page: "0" })).rejects.toBeInstanceOf(ValidationError);
    expect(repository.findPage).not.toHaveBeenCalled();
  });

  it("stores a trimmed contact with the number as +62… (AC-2)", async () => {
    await expect(service.createContact(INPUT)).resolves.toEqual(ROW);
    expect(repository.insert).toHaveBeenCalledWith(STORED);
  });

  it("defaults the sort order to 0", async () => {
    await service.createContact({ name: "Budi", role: "Gembala", mobileNumber: "081234567890" });
    expect(repository.insert).toHaveBeenCalledWith(expect.objectContaining({ sortOrder: 0 }));
  });

  it("answers 400 with a field error for an invalid number (AC-3)", async () => {
    expect(await fieldsOf(service.createContact({ ...INPUT, mobileNumber: "12345" }))).toEqual({
      mobileNumber: "Nomor HP tidak valid",
    });
    expect(repository.insert).not.toHaveBeenCalled();
  });

  it.each([
    [{ name: "  " }, "name"],
    [{ role: "x".repeat(101) }, "role"],
    [{ sortOrder: -1 }, "sortOrder"],
    [{ sortOrder: 1000 }, "sortOrder"],
    [{ sortOrder: 1.5 }, "sortOrder"],
    [{ sortOrder: null }, "sortOrder"],
  ])("answers 400 for %o", async (change, field) => {
    expect(Object.keys((await fieldsOf(service.createContact({ ...INPUT, ...change }))) ?? {})).toEqual([field]);
  });

  it("accepts the sort order bounds", async () => {
    await service.createContact({ ...INPUT, sortOrder: 0 });
    await service.createContact({ ...INPUT, sortOrder: 999 });
    expect(repository.insert).toHaveBeenCalledTimes(2);
  });

  it("updates an existing contact", async () => {
    await expect(service.updateContact("1", INPUT)).resolves.toEqual(ROW);
    expect(repository.update).toHaveBeenCalledWith("1", STORED);
  });

  it("answers 404 when the contact to update is gone", async () => {
    vi.mocked(repository.update).mockResolvedValue(null);
    await expect(service.updateContact("1", INPUT)).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each(["abc", "0", "-1", ""])("rejects the id %j", async (id) => {
    await expect(service.deleteContact(id)).rejects.toBeInstanceOf(ValidationError);
    expect(repository.softDelete).not.toHaveBeenCalled();
  });

  it("deletes softly and reports unknown ids (NOT_FOUND)", async () => {
    await service.deleteContact("1");
    expect(repository.softDelete).toHaveBeenCalledWith("1");

    vi.mocked(repository.softDelete).mockResolvedValue(false);
    await expect(service.deleteContact("1")).rejects.toBeInstanceOf(NotFoundError);
  });
});
