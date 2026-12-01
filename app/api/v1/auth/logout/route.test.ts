import { describe, expect, it, vi } from "vitest";
import { logout } from "@/features/auth/services/authService";
import { POST } from "./route";

vi.mock("@/features/auth/services/authService", () => ({ logout: vi.fn() }));

describe("POST /api/v1/auth/logout", () => {
  it("ends the session and clears the cookie", async () => {
    const response = await POST(new Request("http://test", { method: "POST", headers: { cookie: "kima_session=abc" } }));

    expect(logout).toHaveBeenCalledWith("abc");
    expect(response.status).toBe(204);
    expect(response.headers.get("Set-Cookie")).toContain("kima_session=; ");
    expect(response.headers.get("Set-Cookie")).toContain("Max-Age=0");
  });
});
