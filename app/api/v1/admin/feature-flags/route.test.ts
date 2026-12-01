import { describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { listFlags } from "@/features/featureFlags/services/featureFlagService";
import { UnauthorizedError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ listFlags: vi.fn() }));

describe("GET /api/v1/admin/feature-flags", () => {
  it("lists the flags for an admin", async () => {
    vi.mocked(listFlags).mockResolvedValue([]);
    const response = await GET(new Request("http://test"));
    expect(await response.json()).toEqual({ data: [] });
    expect(requireAdmin).toHaveBeenCalled();
  });

  it("returns 401 without a session", async () => {
    vi.mocked(requireAdmin).mockImplementation(async () => {
      throw new UnauthorizedError();
    });
    expect((await GET(new Request("http://test"))).status).toBe(401);
  });
});
