import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { createResource, listResources } from "@/features/resources/services/resourceService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET, POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/resources/services/resourceService", () => ({ listResources: vi.fn(), createResource: vi.fn() }));

const ITEM = {
  id: "1", type: "warta" as const, judul: "Warta Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};
const BODY = JSON.stringify({
  type: "warta", judul: "Warta Natal", tanggal: "2026-12-01", youtubeUrl: "https://youtu.be/abc123XYZ_-",
});
const list = (query = "?type=warta") => GET(new Request(`http://test/api/v1/admin/resources${query}`));
const create = (body = BODY) => POST(new Request("http://test/api/v1/admin/resources", { method: "POST", body }));

describe("/api/v1/admin/resources", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(listResources).mockResolvedValue({ items: [ITEM], meta: { page: 1, pageSize: 20, total: 1 } });
    vi.mocked(createResource).mockResolvedValue(ITEM);
  });

  it("GET lists one type", async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM], meta: { page: 1, pageSize: 20, total: 1 } });
    expect(listResources).toHaveBeenCalledWith({ type: "warta" });
  });

  it("POST returns the created resource with 201", async () => {
    const response = await create();

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ data: ITEM });
    expect(createResource).toHaveBeenCalledWith({
      type: "warta", judul: "Warta Natal", tanggal: "2026-12-01", youtubeUrl: "https://youtu.be/abc123XYZ_-",
    });
  });

  it("checks the session first", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await list()).status).toBe(401);
    expect((await create()).status).toBe(401);
    expect(listResources).not.toHaveBeenCalled();
    expect(createResource).not.toHaveBeenCalled();
  });

  it("answers 400 with field errors", async () => {
    vi.mocked(createResource).mockRejectedValue(new ValidationError(undefined, { youtubeUrl: "Link harus video YouTube" }));

    const response = await create();

    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({ youtubeUrl: "Link harus video YouTube" });
  });
});
