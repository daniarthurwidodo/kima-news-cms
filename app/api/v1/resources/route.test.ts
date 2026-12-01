import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listResources } from "@/features/resources/services/resourceService";
import { FeatureDisabledError, ValidationError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/resources/services/resourceService", () => ({ listResources: vi.fn() }));

const ITEM = {
  id: "1", type: "warta" as const, judul: "Warta Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};
const get = (query = "?type=warta") => GET(new Request(`http://test/api/v1/resources${query}`));
const failWith = (error: Error) =>
  vi.mocked(listResources).mockImplementation(async () => {
    throw error;
  });

describe("GET /api/v1/resources", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listResources).mockResolvedValue({ items: [ITEM], meta: { page: 1, pageSize: 20, total: 1 } });
  });

  it("returns the list with its page meta", async () => {
    const response = await get("?type=warta&page=2");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM], meta: { page: 1, pageSize: 20, total: 1 } });
    expect(listResources).toHaveBeenCalledWith({ type: "warta", page: "2" });
  });

  it("answers 403 when the feature is off, before touching the service", async () => {
    vi.mocked(assertFeatureEnabled).mockRejectedValue(new FeatureDisabledError());

    expect((await get()).status).toBe(403);
    expect(assertFeatureEnabled).toHaveBeenCalledWith("resources");
    expect(listResources).not.toHaveBeenCalled();
  });

  it("answers 400 without a usable type", async () => {
    failWith(new ValidationError(undefined, { type: "Tipe wajib diisi" }));

    const response = await get("");

    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({ type: "Tipe wajib diisi" });
  });
});
