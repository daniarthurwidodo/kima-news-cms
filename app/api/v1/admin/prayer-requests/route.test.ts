import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { listPrayerRequests } from "@/features/prayerRequests/services/prayerRequestService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/prayerRequests/services/prayerRequestService", () => ({ listPrayerRequests: vi.fn() }));

const list = (query = "") => GET(new Request(`http://test/api/v1/admin/prayer-requests${query}`));

describe("GET /api/v1/admin/prayer-requests", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
  });

  it("passes the query to the service and returns a paginated list", async () => {
    vi.mocked(listPrayerRequests).mockResolvedValue({ items: [], meta: { page: 2, pageSize: 20, total: 21 } });
    const response = await list("?status=new&page=2");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [], meta: { page: 2, pageSize: 20, total: 21 } });
    expect(listPrayerRequests).toHaveBeenCalledWith({ status: "new", page: "2" });
  });

  it("answers 401 without a session", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());
    expect((await list()).status).toBe(401);
    expect(listPrayerRequests).not.toHaveBeenCalled();
  });

  it("answers 400 for a bad query", async () => {
    vi.mocked(listPrayerRequests).mockRejectedValue(new ValidationError());
    expect((await list("?status=done")).status).toBe(400);
  });
});
