import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { deletePersembahan, updatePersembahan } from "@/features/persembahan/services/persembahanService";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { DELETE, PUT } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/persembahan/services/persembahanService", () => ({
  updatePersembahan: vi.fn(),
  deletePersembahan: vi.fn(),
}));

const ITEM = {
  id: "5", jenis: "Misi", picContactId: "7", pic: { name: "Sari", mobileNumber: "+6281234567890" },
  accountNumber: "1234567890", bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 0,
};
const BODY = JSON.stringify({ ...ITEM, id: undefined, pic: undefined });
const context = (id = "5") => ({ params: Promise.resolve({ id }) });
const put = (body = BODY) => PUT(new Request("http://test", { method: "PUT", body }), context());
const remove = () => DELETE(new Request("http://test", { method: "DELETE" }), context());

describe("/api/v1/admin/persembahans/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(updatePersembahan).mockResolvedValue(ITEM);
  });

  it("PUT returns the updated item", async () => {
    const response = await put();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(updatePersembahan).toHaveBeenCalledWith("5", JSON.parse(BODY));
  });

  it("DELETE answers 204 with no body", async () => {
    const response = await remove();

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(deletePersembahan).toHaveBeenCalledWith("5");
  });

  it.each([
    [new UnauthorizedError(), 401],
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    vi.mocked(updatePersembahan).mockRejectedValue(error);
    vi.mocked(deletePersembahan).mockRejectedValue(error);

    expect((await put()).status).toBe(status);
    expect((await remove()).status).toBe(status);
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await put()).status).toBe(401);
    expect((await remove()).status).toBe(401);
    expect(updatePersembahan).not.toHaveBeenCalled();
    expect(deletePersembahan).not.toHaveBeenCalled();
  });
});
