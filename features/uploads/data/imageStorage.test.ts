import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { saveImage } from "./imageStorage";

vi.mock("@vercel/blob", () => ({ put: vi.fn(async () => ({ url: "https://x.public.blob.vercel-storage.com/a.png" })) }));
vi.mock("node:fs/promises", () => ({ mkdir: vi.fn(), writeFile: vi.fn() }));

const BYTES = Buffer.from([1]);

describe("saveImage", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("writes to public/uploads outside Vercel", async () => {
    vi.stubEnv("VERCEL", "");
    await expect(saveImage("a.png", BYTES, "image/png")).resolves.toBe("/uploads/a.png");

    expect(mkdir).toHaveBeenCalledWith(expect.stringMatching(/public\/uploads$/), { recursive: true });
    expect(writeFile).toHaveBeenCalledWith(expect.stringMatching(/public\/uploads\/a\.png$/), BYTES);
    expect(put).not.toHaveBeenCalled();
  });

  it("uses Vercel Blob on Vercel", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "token");
    await expect(saveImage("a.png", BYTES, "image/png")).resolves.toContain("blob.vercel-storage.com");

    expect(put).toHaveBeenCalledWith("a.png", BYTES, { access: "public", contentType: "image/png" });
    expect(writeFile).not.toHaveBeenCalled();
  });

  it("fails on Vercel without a token", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", "");
    await expect(saveImage("a.png", BYTES, "image/png")).rejects.toThrow("BLOB_READ_WRITE_TOKEN");
  });
});
