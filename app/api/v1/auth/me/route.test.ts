import { describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/shared/lib/errors";
import { requireAdmin } from "@/features/auth/lib/session";
import { GET } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));

describe("GET /api/v1/auth/me", () => {
  it("returns only the email", async () => {
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    const response = await GET(new Request("http://test"));
    expect(await response.json()).toEqual({ data: { email: "a@b.id" } });
  });

  it("returns 401 without a session", async () => {
    vi.mocked(requireAdmin).mockImplementation(async () => {
      throw new UnauthorizedError();
    });
    expect((await GET(new Request("http://test"))).status).toBe(401);
  });
});
