import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assertSaltConfigured, clientIpOf, submitterHashOf } from "./submitterHash";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
const requestWith = (headers: Record<string, string>) => new Request("http://test", { headers });

describe("clientIpOf", () => {
  it("takes the first x-forwarded-for entry", () => {
    expect(clientIpOf(requestWith({ "x-forwarded-for": " 203.0.113.7 , 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("falls back to a shared bucket without the header", () => {
    expect(clientIpOf(requestWith({}))).toBe("unknown");
  });
});

describe("submitterHashOf", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is a salted, deterministic sha256", () => {
    vi.stubEnv("PRAYER_HASH_SALT", "garam");
    const hash = submitterHashOf("203.0.113.7");
    expect(hash).toBe(submitterHashOf("203.0.113.7"));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(sha256("203.0.113.7"));
    expect(hash).not.toBe(submitterHashOf("203.0.113.8"));
  });

  it("refuses to hash without a salt", () => {
    vi.stubEnv("PRAYER_HASH_SALT", "");
    expect(() => submitterHashOf("203.0.113.7")).toThrow("PRAYER_HASH_SALT");
    expect(() => assertSaltConfigured()).toThrow("PRAYER_HASH_SALT");
  });
});
