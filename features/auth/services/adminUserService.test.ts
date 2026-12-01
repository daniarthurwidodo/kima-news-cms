import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAdminByEmail, insertAdmin } from "@/features/auth/data/adminUserRepository";
import { ConflictError, ValidationError } from "@/shared/lib/errors";
import { createAdmin } from "./adminUserService";

vi.mock("@/features/auth/data/adminUserRepository", () => ({ findAdminByEmail: vi.fn(), insertAdmin: vi.fn() }));

describe("createAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("stores a lowercase email and a password hash", async () => {
    vi.mocked(findAdminByEmail).mockResolvedValue(null);
    await createAdmin({ email: " Admin@Kima.local ", password: "rahasia-123" });

    const [stored] = vi.mocked(insertAdmin).mock.calls[0];
    expect(stored.email).toBe("admin@kima.local");
    expect(stored.passwordHash).not.toContain("rahasia-123");
  });

  it("refuses an email that already exists", async () => {
    vi.mocked(findAdminByEmail).mockResolvedValue({ id: "1", email: "admin@kima.local", passwordHash: "x" });
    await expect(createAdmin({ email: "admin@kima.local", password: "rahasia-123" })).rejects.toBeInstanceOf(ConflictError);
    expect(insertAdmin).not.toHaveBeenCalled();
  });

  it("refuses a short password", async () => {
    await expect(createAdmin({ email: "admin@kima.local", password: "pendek" })).rejects.toBeInstanceOf(ValidationError);
  });
});
