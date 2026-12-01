import { beforeEach, describe, expect, it, vi } from "vitest";
import { saveImage } from "@/features/uploads/data/imageStorage";
import { ValidationError } from "@/shared/lib/errors";
import { storeImage } from "./uploadService";

vi.mock("@/features/uploads/data/imageStorage", () => ({ saveImage: vi.fn(async (name: string) => `/uploads/${name}`) }));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const WEBP = [..."RIFF", "\0", "\0", "\0", "\0", ..."WEBP"].map((part) => (typeof part === "string" ? part.charCodeAt(0) : part));
const GIF = [..."GIF89a"].map((letter) => letter.charCodeAt(0));
const file = (bytes: number[], type: string, size = bytes.length) => {
  const content = new Uint8Array(size);
  content.set(bytes);
  return new File([content], "foto", { type });
};

describe("storeImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    [PNG, "image/png", "png"],
    [JPEG, "image/jpeg", "jpg"],
    [WEBP, "image/webp", "webp"],
  ])("stores a real image under a generated name (%#)", async (bytes, type, extension) => {
    const { url } = await storeImage(file(bytes, type));
    expect(url).toMatch(new RegExp(`^/uploads/[0-9a-f-]{36}\\.${extension}$`));
    expect(saveImage).toHaveBeenCalledWith(expect.any(String), expect.any(Buffer), type);
  });

  it.each([
    ["a gif", file(GIF, "image/gif")],
    ["a gif claiming to be a png", file(GIF, "image/png")],
    ["html claiming to be a jpeg", file([0x3c, 0x68], "image/jpeg")],
    ["an empty file", file([], "image/png")],
    ["3 MB", file(PNG, "image/png", 3 * 1024 * 1024)],
    ["a text field", "foto.png"],
    ["nothing", null],
  ])("rejects %s without storing it", async (_label, input) => {
    const error = await storeImage(input).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ValidationError);
    expect((error as ValidationError).fields?.file).toBeTruthy();
    expect(saveImage).not.toHaveBeenCalled();
  });

  it("accepts exactly 2 MB", async () => {
    await expect(storeImage(file(PNG, "image/png", 2 * 1024 * 1024))).resolves.toBeTruthy();
  });
});
