import { describe, expect, it, vi } from "vitest";
import { apiRequest } from "./apiClient";
import { uploadImage } from "./uploadApiClient";

vi.mock("./apiClient", () => ({ apiRequest: vi.fn(async () => ({ data: { url: "/uploads/a.png" } })) }));

describe("uploadImage", () => {
  it("posts the file as form data and returns the url", async () => {
    const file = new File(["x"], "a.png", { type: "image/png" });
    await expect(uploadImage(file)).resolves.toBe("/uploads/a.png");

    const [path, init] = vi.mocked(apiRequest).mock.calls[0];
    expect(path).toBe("/api/v1/admin/uploads");
    expect(init?.method).toBe("POST");
    expect((init?.body as FormData).get("file")).toBe(file);
    // The browser sets the multipart boundary itself.
    expect(init?.headers).toBeUndefined();
  });
});
