import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { deleteResource, updateResource } from "@/features/resources/services/resourceService";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { DELETE, PUT } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/resources/services/resourceService", () => ({ updateResource: vi.fn(), deleteResource: vi.fn() }));

const ITEM = {
  id: "5", type: "kotbah" as const, judul: "Kotbah Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};
const BODY = JSON.stringify({
  type: "kotbah", judul: "Kotbah Natal", tanggal: "2026-12-01", youtubeUrl: "https://youtu.be/abc123XYZ_-",
});
const context = (id = "5") => ({ params: Promise.resolve({ id }) });
const put = (body = BODY) => PUT(new Request("http://test", { method: "PUT", body }), context());
const remove = () => DELETE(new Request("http://test", { method: "DELETE" }), context());

describe("/api/v1/admin/resources/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(updateResource).mockResolvedValue(ITEM);
  });

  it("PUT returns the updated resource", async () => {
    const response = await put();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(updateResource).toHaveBeenCalledWith("5", JSON.parse(BODY));
  });

  it("DELETE answers 204 with no body", async () => {
    const response = await remove();

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(deleteResource).toHaveBeenCalledWith("5");
  });

  it.each([
    [new UnauthorizedError(), 401],
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    vi.mocked(updateResource).mockRejectedValue(error);
    vi.mocked(deleteResource).mockRejectedValue(error);

    expect((await put()).status).toBe(status);
    expect((await remove()).status).toBe(status);
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await put()).status).toBe(401);
    expect(updateResource).not.toHaveBeenCalled();
    expect(deleteResource).not.toHaveBeenCalled();
  });
});
