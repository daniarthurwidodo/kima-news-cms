import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { createPersembahan, listPersembahans } from "@/features/persembahan/services/persembahanService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET, POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/persembahan/services/persembahanService", () => ({
  listPersembahans: vi.fn(),
  createPersembahan: vi.fn(),
}));

const ITEM = {
  id: "1", jenis: "Persepuluhan", picContactId: "7", pic: { name: "Sari", mobileNumber: "+6281234567890" },
  accountNumber: "1234567890", bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 1,
};
const BODY = { ...ITEM, id: undefined, pic: undefined, accountNumber: "123-456 7890" };
const META = { page: 1, pageSize: 20, total: 1 };
const list = (query = "?page=1") => GET(new Request(`http://test/api/v1/admin/persembahans${query}`));
const create = (body = JSON.stringify(BODY)) =>
  POST(new Request("http://test/api/v1/admin/persembahans", { method: "POST", body }));

describe("/api/v1/admin/persembahans", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(listPersembahans).mockResolvedValue({ items: [ITEM], meta: META });
    vi.mocked(createPersembahan).mockResolvedValue(ITEM);
  });

  it("GET lists one page with its meta", async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM], meta: META });
    expect(listPersembahans).toHaveBeenCalledWith({ page: "1" });
  });

  it("POST returns the created item with 201", async () => {
    const response = await create();

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(createPersembahan).toHaveBeenCalledWith(JSON.parse(JSON.stringify(BODY)));
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await list()).status).toBe(401);
    expect((await create()).status).toBe(401);
    expect(listPersembahans).not.toHaveBeenCalled();
    expect(createPersembahan).not.toHaveBeenCalled();
  });

  it("answers 400 with field errors (AC-10)", async () => {
    vi.mocked(createPersembahan).mockRejectedValue(new ValidationError(undefined, { picContactId: "Kontak tidak ditemukan" }));

    const response = await create();

    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatchObject({
      code: "VALIDATION_ERROR",
      fields: { picContactId: "Kontak tidak ditemukan" },
    });
  });

  it("answers 400 for a malformed body", async () => {
    expect((await create("{")).status).toBe(400);
    expect(createPersembahan).not.toHaveBeenCalled();
  });
});
