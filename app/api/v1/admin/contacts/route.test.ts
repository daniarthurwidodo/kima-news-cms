import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { createContact, listContacts } from "@/features/contacts/services/contactService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET, POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/contacts/services/contactService", () => ({ listContacts: vi.fn(), createContact: vi.fn() }));

const ITEM = { id: "1", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 0, isListed: true, photoUrl: null };
const META = { page: 1, pageSize: 20, total: 1 };
const BODY = JSON.stringify({ name: "Budi", role: "Gembala", mobileNumber: "0812-3456-7890", sortOrder: 0 });
const list = (query = "?q=budi&page=1") => GET(new Request(`http://test/api/v1/admin/contacts${query}`));
const create = (body = BODY) => POST(new Request("http://test/api/v1/admin/contacts", { method: "POST", body }));

describe("/api/v1/admin/contacts", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(listContacts).mockResolvedValue({ items: [ITEM], meta: META });
    vi.mocked(createContact).mockResolvedValue(ITEM);
  });

  it("GET lists a page with its meta", async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM], meta: META });
    expect(listContacts).toHaveBeenCalledWith({ q: "budi", page: "1" });
  });

  it("POST returns the created contact with 201", async () => {
    const response = await create();

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(createContact).toHaveBeenCalledWith(JSON.parse(BODY));
  });

  it("answers 400 for a malformed body", async () => {
    expect((await create("{")).status).toBe(400);
    expect(createContact).not.toHaveBeenCalled();
  });

  it("answers 400 with the field error (AC-3)", async () => {
    vi.mocked(createContact).mockRejectedValue(new ValidationError(undefined, { mobileNumber: "Nomor HP tidak valid" }));

    const response = await create();

    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatchObject({
      code: "VALIDATION_ERROR",
      fields: { mobileNumber: "Nomor HP tidak valid" },
    });
  });

  it("answers 401 before touching the service", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await list()).status).toBe(401);
    expect((await create()).status).toBe(401);
    expect(listContacts).not.toHaveBeenCalled();
    expect(createContact).not.toHaveBeenCalled();
  });
});
