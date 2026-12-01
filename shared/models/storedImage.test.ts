import { describe, expect, it } from "vitest";
import { storedImageUrlSchema } from "./storedImage";

describe("storedImageUrlSchema", () => {
  it.each([null, "/uploads/3b1f.webp", "https://abc123.public.blob.vercel-storage.com/3b1f.jpg"])("accepts %s", (url) => {
    expect(storedImageUrlSchema.safeParse(url).success).toBe(true);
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
  ])("rejects %s", (url) => {
    expect(storedImageUrlSchema.safeParse(url).success).toBe(false);
  });
});
