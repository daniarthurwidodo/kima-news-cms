import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { deleteKomsel, updateKomsel } from "@/features/komsel/services/komselService";
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { DELETE, PUT } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/komsel/services/komselService", () => ({ updateKomsel: vi.fn(), deleteKomsel: vi.fn() }));

const ITEM = {
  id: "5", code: "KS-05", name: "Komsel Timur", location: "Jakarta Timur",
  picContactId: "9", pic: { name: "Sari", mobileNumber: "+6281234567890" },
};
const BODY = JSON.stringify({ code: "KS-05", name: "Komsel Timur", picContactId: "9", location: "Jakarta Timur" });
const context = (id = "5") => ({ params: Promise.resolve({ id }) });
const put = (body = BODY) => PUT(new Request("http://test", { method: "PUT", body }), context());
const remove = () => DELETE(new Request("http://test", { method: "DELETE" }), context());

describe("/api/v1/admin/komsels/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(updateKomsel).mockResolvedValue(ITEM);
  });

  it("PUT returns the updated komsel", async () => {
    const response = await put();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(updateKomsel).toHaveBeenCalledWith("5", JSON.parse(BODY));
  });

  it("DELETE answers 204 with no body", async () => {
    const response = await remove();

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(deleteKomsel).toHaveBeenCalledWith("5");
  });

  it.each([
    [new UnauthorizedError(), 401],
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    vi.mocked(updateKomsel).mockRejectedValue(error);
    vi.mocked(deleteKomsel).mockRejectedValue(error);

    expect((await put()).status).toBe(status);
    expect((await remove()).status).toBe(status);
  });

  it("PUT answers 409 with the code field when the code is taken", async () => {
    vi.mocked(updateKomsel).mockRejectedValue(new ConflictError("Kode sudah dipakai", { code: "Kode sudah dipakai" }));

    const response = await put();

    expect(response.status).toBe(409);
    expect((await response.json()).error).toEqual({
      code: "CONFLICT", message: "Kode sudah dipakai", fields: { code: "Kode sudah dipakai" },
    });
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await put()).status).toBe(401);
    expect((await remove()).status).toBe(401);
    expect(updateKomsel).not.toHaveBeenCalled();
    expect(deleteKomsel).not.toHaveBeenCalled();
  });
});
