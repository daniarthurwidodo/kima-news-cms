import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password", () => {
  it("never stores the plain password", async () => {
    const stored = await hashPassword("rahasia-123");
    expect(stored).not.toContain("rahasia-123");
    expect(stored).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/);
  });

  it("verifies the right password only", async () => {
    const stored = await hashPassword("rahasia-123");
    await expect(verifyPassword("rahasia-123", stored)).resolves.toBe(true);
    await expect(verifyPassword("rahasia-124", stored)).resolves.toBe(false);
  });

  it("salts every hash", async () => {
    expect(await hashPassword("rahasia-123")).not.toBe(await hashPassword("rahasia-123"));
  });

  it.each(["", "no-separator", "ab:cd"])("rejects the malformed hash %o", async (stored) => {
    await expect(verifyPassword("rahasia-123", stored)).resolves.toBe(false);
  });
});
