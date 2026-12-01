import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { createKomsel, listKomsels } from "@/features/komsel/services/komselService";
import { ConflictError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET, POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/komsel/services/komselService", () => ({ listKomsels: vi.fn(), createKomsel: vi.fn() }));

const ITEM = {
  id: "1", code: "KS-01", name: "Komsel Barat", location: "Jakarta Barat",
  picContactId: "7", pic: { name: "Budi", mobileNumber: "+6281234567890" },
};
const BODY = JSON.stringify({ code: "ks-01", name: "Komsel Barat", picContactId: "7", location: "Jakarta Barat" });
const list = (query = "?q=barat&page=2") => GET(new Request(`http://test/api/v1/admin/komsels${query}`));
const create = (body = BODY) => POST(new Request("http://test/api/v1/admin/komsels", { method: "POST", body }));

describe("/api/v1/admin/komsels", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(listKomsels).mockResolvedValue({ items: [ITEM], meta: { page: 2, pageSize: 20, total: 21 } });
    vi.mocked(createKomsel).mockResolvedValue(ITEM);
  });

  it("GET lists a searched page", async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM], meta: { page: 2, pageSize: 20, total: 21 } });
    expect(listKomsels).toHaveBeenCalledWith({ q: "barat", page: "2" });
  });

  it("POST returns the created komsel with 201", async () => {
    const response = await create();

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(createKomsel).toHaveBeenCalledWith(JSON.parse(BODY));
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await list()).status).toBe(401);
    expect((await create()).status).toBe(401);
    expect(listKomsels).not.toHaveBeenCalled();
    expect(createKomsel).not.toHaveBeenCalled();
  });

  it("answers 400 for a malformed body", async () => {
    const response = await create("{");

    expect(response.status).toBe(400);
    expect(createKomsel).not.toHaveBeenCalled();
  });

  it.each([
    [new ValidationError(undefined, { name: "Wajib diisi" }), 400, { name: "Wajib diisi" }],
    [new ConflictError("Kode sudah dipakai", { code: "Kode sudah dipakai" }), 409, { code: "Kode sudah dipakai" }],
  ])("maps %o to %i with its field", async (error, status, fields) => {
    vi.mocked(createKomsel).mockRejectedValue(error);

    const response = await create();

    expect(response.status).toBe(status);
    expect((await response.json()).error.fields).toEqual(fields);
  });
});
