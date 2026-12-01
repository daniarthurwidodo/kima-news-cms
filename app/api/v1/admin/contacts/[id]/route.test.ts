import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { deleteContact, updateContact } from "@/features/contacts/services/contactService";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { DELETE, PUT } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/contacts/services/contactService", () => ({ updateContact: vi.fn(), deleteContact: vi.fn() }));

const ITEM = { id: "5", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 2, isListed: false, photoUrl: null };
const BODY = JSON.stringify({ name: "Budi", role: "Gembala", mobileNumber: "081234567890", sortOrder: 2 });
const context = (id = "5") => ({ params: Promise.resolve({ id }) });
const put = (body = BODY) => PUT(new Request("http://test", { method: "PUT", body }), context());
const remove = () => DELETE(new Request("http://test", { method: "DELETE" }), context());

describe("/api/v1/admin/contacts/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(updateContact).mockResolvedValue(ITEM);
  });

  it("PUT returns the updated contact", async () => {
    const response = await put();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(updateContact).toHaveBeenCalledWith("5", JSON.parse(BODY));
  });

  it("DELETE answers 204 with no body", async () => {
    const response = await remove();

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(deleteContact).toHaveBeenCalledWith("5");
  });

  it.each([
    [new UnauthorizedError(), 401],
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    vi.mocked(updateContact).mockRejectedValue(error);
    vi.mocked(deleteContact).mockRejectedValue(error);

    expect((await put()).status).toBe(status);
    expect((await remove()).status).toBe(status);
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await put()).status).toBe(401);
    expect((await remove()).status).toBe(401);
    expect(updateContact).not.toHaveBeenCalled();
    expect(deleteContact).not.toHaveBeenCalled();
  });
});
