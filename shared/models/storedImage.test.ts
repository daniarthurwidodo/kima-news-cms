import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storedImageUrlSchema } from "./storedImage";

const BLOB_URL = "https://abc123.public.blob.vercel-storage.com/3b1f.jpg";
const LOCAL_PATH = "/uploads/3b1f.webp";

const isAccepted = (url: unknown) => storedImageUrlSchema.safeParse(url).success;

describe("storedImageUrlSchema", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe("off Vercel", () => {
    beforeEach(() => vi.stubEnv("VERCEL", ""));

    it.each([null, LOCAL_PATH])("accepts %s", (url) => {
      expect(isAccepted(url)).toBe(true);
    });

    it("rejects a Blob URL", () => {
      expect(isAccepted(BLOB_URL)).toBe(false);
    });
  });

  describe("on Vercel", () => {
    beforeEach(() => vi.stubEnv("VERCEL", "1"));

    it.each([null, BLOB_URL])("accepts %s", (url) => {
      expect(isAccepted(url)).toBe(true);
    });

    it("rejects a local path", () => {
      expect(isAccepted(LOCAL_PATH)).toBe(false);
    });
  });

  it.each([
    "",
    "https://evil.com/x.jpg",
    "http://abc.public.blob.vercel-storage.com/x.jpg",
    "https://public.blob.vercel-storage.com.evil.com/x.jpg",
    "/uploads/../secret",
    "/uploads/a/b.jpg",
    "/other/x.jpg",
    "javascript:alert(1)",
  ])("rejects %s on both hosts", (url) => {
    vi.stubEnv("VERCEL", "1");
    expect(isAccepted(url)).toBe(false);
    vi.stubEnv("VERCEL", "");
    expect(isAccepted(url)).toBe(false);
  });
});
