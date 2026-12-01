import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { deletePrayerRequest, setPrayerRequestStatus } from "@/features/prayerRequests/services/prayerRequestService";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { DELETE, PATCH } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/prayerRequests/services/prayerRequestService", () => ({
  setPrayerRequestStatus: vi.fn(),
  deletePrayerRequest: vi.fn(),
}));

const context = (id = "5") => ({ params: Promise.resolve({ id }) });
const patch = (body: string, id?: string) =>
  PATCH(new Request("http://test", { method: "PATCH", body }), context(id));
const remove = (id?: string) => DELETE(new Request("http://test", { method: "DELETE" }), context(id));

const ITEM = {
  id: "5",
  judul: "J",
  deskripsi: "D",
  status: "prayed" as const,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T01:00:00.000Z",
};

describe("/api/v1/admin/prayer-requests/:id", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
  });

  it("PATCH returns the updated request", async () => {
    vi.mocked(setPrayerRequestStatus).mockResolvedValue(ITEM);
    const response = await patch('{"status":"prayed"}');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(setPrayerRequestStatus).toHaveBeenCalledWith("5", { status: "prayed" });
  });

  it("DELETE answers 204 with no body", async () => {
    const response = await remove();
    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(deletePrayerRequest).toHaveBeenCalledWith("5");
  });

  it.each([
    [new UnauthorizedError(), 401],
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    vi.mocked(setPrayerRequestStatus).mockRejectedValue(error);
    vi.mocked(deletePrayerRequest).mockRejectedValue(error);
    expect((await patch('{"status":"new"}')).status).toBe(status);
    expect((await remove()).status).toBe(status);
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());
    expect((await patch("{bad")).status).toBe(401);
    expect((await remove()).status).toBe(401);
    expect(setPrayerRequestStatus).not.toHaveBeenCalled();
    expect(deletePrayerRequest).not.toHaveBeenCalled();
  });
});
