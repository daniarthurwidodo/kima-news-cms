import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { storeImage } from "@/features/uploads/services/uploadService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/uploads/services/uploadService", () => ({ storeImage: vi.fn() }));

function upload(body: BodyInit) {
  return POST(new Request("http://test", { method: "POST", body }));
}
function formWithFile() {
  const form = new FormData();
  form.set("file", new File(["x"], "a.png", { type: "image/png" }));
  return form;
}

describe("POST /api/v1/admin/uploads", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 201 with the stored url", async () => {
    vi.mocked(storeImage).mockResolvedValue({ url: "/uploads/a.png" });
    const response = await upload(formWithFile());

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: { url: "/uploads/a.png" } });
    expect(vi.mocked(storeImage).mock.calls[0][0]).toBeInstanceOf(File);
  });

  it("needs a session", async () => {
    vi.mocked(requireAdmin).mockImplementation(async () => {
      throw new UnauthorizedError();
    });
    expect((await upload(formWithFile())).status).toBe(401);
    expect(storeImage).not.toHaveBeenCalled();
  });

  it("answers 400 for a body that is not a form", async () => {
    const response = await upload("not a form");
    expect(response.status).toBe(400);
    expect((await response.json()).error.fields.file).toBeTruthy();
  });

  it("passes validation errors through", async () => {
    vi.mocked(storeImage).mockImplementation(async () => {
      throw new ValidationError(undefined, { file: "Terlalu besar" });
    });
    expect((await upload(formWithFile())).status).toBe(400);
  });
});
