import { describe, expect, it, vi } from "vitest";
import { getSessionAdmin } from "@/features/auth/services/authService";
import { UnauthorizedError } from "@/shared/lib/errors";
import { requireAdmin } from "./session";
import { buildSessionCookie, clearSessionCookie, readSessionToken } from "./sessionCookie";

vi.mock("@/features/auth/services/authService", () => ({
  getSessionAdmin: vi.fn(async (token: string | null) => (token === "valid" ? { id: "7", email: "a@b.id" } : null)),
}));

const requestWith = (cookie?: string) => new Request("http://test", { headers: cookie ? { cookie } : {} });

describe("requireAdmin", () => {
  it("returns the admin for a valid token", async () => {
    await expect(requireAdmin(requestWith("other=1; kima_session=valid"))).resolves.toEqual({ id: "7", email: "a@b.id" });
    expect(getSessionAdmin).toHaveBeenCalledWith("valid");
  });

  it.each([undefined, "kima_session=forged", "kima_session=expired", "kima_session="])("rejects %o", async (cookie) => {
    await expect(requireAdmin(requestWith(cookie))).rejects.toBeInstanceOf(UnauthorizedError);
  });
});

describe("session cookie", () => {
  it("is httpOnly, lax, site wide and lives 7 days", () => {
    expect(buildSessionCookie("abc", false)).toBe("kima_session=abc; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax");
  });

  it("is Secure in production", () => {
    expect(buildSessionCookie("abc", true)).toContain("; Secure");
  });

  it("expires immediately when cleared", () => {
    expect(clearSessionCookie(false)).toContain("Max-Age=0");
  });

  it("reads only the exact cookie name", () => {
    expect(readSessionToken(requestWith("xkima_session=nope"))).toBeNull();
  });
});
