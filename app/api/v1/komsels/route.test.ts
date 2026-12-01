import { connection } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listPublicKomsels } from "@/features/komsel/services/komselService";
import { FeatureDisabledError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/komsel/services/komselService", () => ({ listPublicKomsels: vi.fn() }));

const ITEM = {
  id: "1", code: "KS-01", name: "Komsel Barat", location: "Jakarta Barat", pic: { name: "Budi", mobileNumber: "+6281234567890" },
};
const get = () => GET();

describe("GET /api/v1/komsels", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listPublicKomsels).mockResolvedValue([ITEM]);
  });

  it("returns every komsel without page meta", async () => {
    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM] });
    // Without it Next prerenders the list at build time.
    expect(connection).toHaveBeenCalled();
  });

  it("answers 403 when the feature is off, before touching the service", async () => {
    vi.mocked(assertFeatureEnabled).mockRejectedValue(new FeatureDisabledError());

    expect((await get()).status).toBe(403);
    expect(assertFeatureEnabled).toHaveBeenCalledWith("komsel");
    expect(listPublicKomsels).not.toHaveBeenCalled();
  });

  it("answers 500 with the generic message when the service fails", async () => {
    vi.mocked(listPublicKomsels).mockRejectedValue(new Error("db down"));

    const response = await get();

    expect(response.status).toBe(500);
    expect((await response.json()).error.message).toBe("Terjadi kesalahan pada server");
  });
});
