import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import * as repository from "@/features/contacts/data/contactRepository";
import * as service from "./contactService";

vi.mock("@/features/contacts/data/contactRepository", () => ({
  findListedSorted: vi.fn(),
  findOptions: vi.fn(),
  findPage: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  softDelete: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const INPUT = { name: " Budi ", role: " Gembala ", mobileNumber: "0812-3456-7890", sortOrder: 1 };
const STORED = {
  name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 1, isListed: true, photoUrl: null,
};
const ROW = { id: "1", ...STORED };

async function fieldsOf(promise: Promise<unknown>) {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ValidationError);
  return (error as ValidationError).fields;
}

describe("contactService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.findListedSorted).mockResolvedValue([ROW]);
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
    vi.mocked(repository.findListedSorted).mockResolvedValue(ordered);

    await expect(service.listPublicContacts()).resolves.toEqual(ordered);
  });

  it("lists only listed contacts publicly (AC-8)", async () => {
    await service.listPublicContacts();
    expect(repository.findListedSorted).toHaveBeenCalledOnce();
  });

  it("lists every live contact as an option, sorted by name (AC-9)", async () => {
    const options = [
      { id: "3", name: "Ani", role: "PIC" },
      { id: "1", name: "Budi", role: "Gembala" },
      { id: "2", name: "Citra", role: "PIC" },
    ];
    vi.mocked(repository.findOptions).mockResolvedValue(options);

    await expect(service.listContactOptions()).resolves.toEqual(options);
  });

  it("answers an empty option list when there are no contacts", async () => {
    vi.mocked(repository.findOptions).mockResolvedValue([]);
    await expect(service.listContactOptions()).resolves.toEqual([]);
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

  it("defaults the sort order to 0 and the contact to listed", async () => {
    await service.createContact({ name: "Budi", role: "Gembala", mobileNumber: "081234567890" });
    expect(repository.insert).toHaveBeenCalledWith(expect.objectContaining({ sortOrder: 0, isListed: true }));
  });

  it("stores an uploaded photo", async () => {
    await service.createContact({ ...INPUT, photoUrl: "/uploads/abc-123.png" });
    expect(repository.insert).toHaveBeenCalledWith({ ...STORED, photoUrl: "/uploads/abc-123.png" });
  });

  it("clears the photo with null (AC-14)", async () => {
    await service.updateContact("1", { ...INPUT, photoUrl: null });
    expect(repository.update).toHaveBeenCalledWith("1", { ...STORED, photoUrl: null });
  });

  it.each(["https://evil.com/a.png", "/uploads/../x.png", "", "javascript:alert(1)", 42])(
    "answers 400 for the photo %j (AC-15)",
    async (photoUrl) => {
      expect(Object.keys((await fieldsOf(service.createContact({ ...INPUT, photoUrl }))) ?? {})).toEqual(["photoUrl"]);
      expect(repository.insert).not.toHaveBeenCalled();
    },
  );

  it("stores a hidden contact (AC-8)", async () => {
    await service.createContact({ ...INPUT, isListed: false });
    expect(repository.insert).toHaveBeenCalledWith({ ...STORED, isListed: false });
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
    [{ isListed: "yes" }, "isListed"],
    [{ isListed: null }, "isListed"],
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
