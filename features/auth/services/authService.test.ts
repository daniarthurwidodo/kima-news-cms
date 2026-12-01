import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findActiveByTokenHash, insertSession, softDeleteByTokenHash } from "@/features/auth/data/adminSessionRepository";
import { findAdminByEmail } from "@/features/auth/data/adminUserRepository";
import { deleteAttempt, findRecentAttemptTimes, insertAttempt } from "@/features/auth/data/loginAttemptRepository";
import { RateLimitedError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { hashPassword } from "@/features/auth/lib/password";
import { logger } from "@/shared/lib/logger";
import { getSessionAdmin, login, logout } from "./authService";

vi.mock("@/features/auth/data/adminSessionRepository", () => ({
  findActiveByTokenHash: vi.fn(),
  insertSession: vi.fn(),
  softDeleteByTokenHash: vi.fn(),
}));
vi.mock("@/features/auth/data/adminUserRepository", () => ({ findAdminByEmail: vi.fn() }));
vi.mock("@/features/auth/data/loginAttemptRepository", () => ({
  withEmailLock: vi.fn((_email: string, work: (client: unknown) => unknown) => work({})),
  findRecentAttemptTimes: vi.fn(),
  insertAttempt: vi.fn(),
  deleteAttempt: vi.fn(),
}));

vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn() } }));

const NOW = new Date("2026-12-01T00:00:00Z");
const PASSWORD = "rahasia-123";
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const passwordHash = await hashPassword(PASSWORD);
const ADMIN = { id: "7", email: "admin@kima.local", passwordHash };

describe("login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    vi.mocked(findRecentAttemptTimes).mockResolvedValue([]);
    vi.mocked(insertAttempt).mockResolvedValue("99");
    vi.mocked(findAdminByEmail).mockResolvedValue(ADMIN);
  });

  it("creates a 7 day session and stores only the token hash", async () => {
    const result = await login({ email: " ADMIN@kima.local ", password: PASSWORD });

    expect(findAdminByEmail).toHaveBeenCalledWith("admin@kima.local");
    expect(result.expiresAt).toEqual(new Date("2026-12-08T00:00:00Z"));
    expect(result.email).toBe("admin@kima.local");
    expect(insertSession).toHaveBeenCalledWith({
      tokenHash: sha256(result.token),
      adminUserId: "7",
      expiresAt: result.expiresAt,
    });
  });

  it("does not count a successful login as a failure", async () => {
    await login({ email: ADMIN.email, password: PASSWORD });
    expect(deleteAttempt).toHaveBeenCalledWith("99");
  });

  it.each([
    ["a wrong password", ADMIN],
    ["an unknown email", null],
  ])("answers %s with the same message", async (_case, admin) => {
    vi.mocked(findAdminByEmail).mockResolvedValue(admin);
    const error = await login({ email: ADMIN.email, password: "salah-sekali" }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect((error as Error).message).toBe("Email atau password salah");
    expect(insertSession).not.toHaveBeenCalled();
    expect(deleteAttempt).not.toHaveBeenCalled();
  });

  it("blocks the 6th attempt even with the correct password", async () => {
    const fourteenMinutesAgo = new Date(NOW.getTime() - 14 * 60 * 1000);
    vi.mocked(findRecentAttemptTimes).mockResolvedValue(Array(5).fill(fourteenMinutesAgo));
    const error = await login({ email: ADMIN.email, password: PASSWORD }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(RateLimitedError);
    expect((error as RateLimitedError).retryAfterSeconds).toBe(60);
    expect(findAdminByEmail).not.toHaveBeenCalled();
    expect(insertAttempt).not.toHaveBeenCalled();
  });

  it("rejects a malformed body before touching the database", async () => {
    await expect(login({ email: "bukan-email", password: "x" })).rejects.toBeInstanceOf(ValidationError);
    expect(insertAttempt).not.toHaveBeenCalled();
  });
});

describe("sessions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("looks a session up by the token hash", async () => {
    vi.mocked(findActiveByTokenHash).mockResolvedValue({ id: "7", email: ADMIN.email });
    await expect(getSessionAdmin("abc")).resolves.toEqual({ id: "7", email: ADMIN.email });
    expect(findActiveByTokenHash).toHaveBeenCalledWith(sha256("abc"));
  });

  it("has no admin for a missing, unknown or expired token", async () => {
    vi.mocked(findActiveByTokenHash).mockResolvedValue(null);
    await expect(getSessionAdmin(null)).resolves.toBeNull();
    await expect(getSessionAdmin("expired")).resolves.toBeNull();
    expect(findActiveByTokenHash).toHaveBeenCalledOnce();
  });

  it("soft deletes the session on logout", async () => {
    await logout("abc");
    expect(softDeleteByTokenHash).toHaveBeenCalledWith(sha256("abc"));
  });

  it("ignores a logout without a token", async () => {
    await logout(null);
    expect(softDeleteByTokenHash).not.toHaveBeenCalled();
  });
});

describe("auth logging", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(findRecentAttemptTimes).mockResolvedValue([]);
    vi.mocked(insertAttempt).mockResolvedValue("99");
    vi.mocked(findAdminByEmail).mockResolvedValue(ADMIN);
  });

  const everythingLogged = () => JSON.stringify([...vi.mocked(logger.info).mock.calls, ...vi.mocked(logger.warn).mock.calls]);

  it("logs a success with the admin id only", async () => {
    await login({ email: ADMIN.email, password: PASSWORD });
    expect(logger.info).toHaveBeenCalledWith({ adminUserId: "7" }, "Admin logged in");
    expect(everythingLogged()).not.toContain(ADMIN.email);
    expect(everythingLogged()).not.toContain(PASSWORD);
  });

  it("logs a failure without the email or password", async () => {
    await login({ email: ADMIN.email, password: "salah-sekali" }).catch(() => undefined);
    expect(logger.warn).toHaveBeenCalledWith("Login failed");
    expect(everythingLogged()).not.toContain(ADMIN.email);
    expect(everythingLogged()).not.toContain("salah-sekali");
  });

  it("logs when the limit is hit", async () => {
    vi.mocked(findRecentAttemptTimes).mockResolvedValue(Array(5).fill(new Date()));
    await login({ email: ADMIN.email, password: PASSWORD }).catch(() => undefined);
    expect(logger.warn).toHaveBeenCalledWith({ retryAfterSeconds: expect.any(Number) }, "Login rate limited");
  });
});
