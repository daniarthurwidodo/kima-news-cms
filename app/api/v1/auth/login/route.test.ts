import { describe, expect, it, vi } from "vitest";
import { RateLimitedError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { login } from "@/features/auth/services/authService";
import { POST } from "./route";

vi.mock("@/features/auth/services/authService", () => ({ login: vi.fn() }));

const post = (body: string) => POST(new Request("http://test", { method: "POST", body }));
const failWith = (error: Error) =>
  vi.mocked(login).mockImplementation(async () => {
    throw error;
  });

describe("POST /api/v1/auth/login", () => {
  it("returns the email and sets the session cookie", async () => {
    vi.mocked(login).mockResolvedValue({ token: "abc", expiresAt: new Date(), email: "a@b.id" });
    const response = await post('{"email":"a@b.id","password":"rahasia-123"}');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: { email: "a@b.id" } });
    expect(response.headers.get("Set-Cookie")).toMatch(/^kima_session=abc; Path=\/; .*HttpOnly; SameSite=Lax/);
  });

  it.each([
    [new ValidationError(), 400],
    [new UnauthorizedError("Email atau password salah"), 401],
    [new RateLimitedError(60), 429],
  ])("maps %o to its status without a cookie", async (error, status) => {
    failWith(error);
    const response = await post("{}");
    expect(response.status).toBe(status);
    expect(response.headers.get("Set-Cookie")).toBeNull();
  });

  it("returns 400 for malformed JSON", async () => {
    expect((await post("{bad")).status).toBe(400);
  });
});
