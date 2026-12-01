import { afterEach, describe, expect, it, vi } from "vitest";
import { register } from "./instrumentation";

describe("register (server startup)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails the Node.js server at startup when PRAYER_HASH_SALT is missing", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("PRAYER_HASH_SALT", "");
    await expect(register()).rejects.toThrow("PRAYER_HASH_SALT is not set");
  });

  it("starts when PRAYER_HASH_SALT is set", async () => {
    vi.stubEnv("NEXT_RUNTIME", "nodejs");
    vi.stubEnv("PRAYER_HASH_SALT", "garam");
    await expect(register()).resolves.toBeUndefined();
  });

  it("skips the check on the Edge runtime, where node:crypto is unavailable", async () => {
    vi.stubEnv("NEXT_RUNTIME", "edge");
    vi.stubEnv("PRAYER_HASH_SALT", "");
    await expect(register()).resolves.toBeUndefined();
  });
});
