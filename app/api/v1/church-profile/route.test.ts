import { connection } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPublicChurchProfile } from "@/features/churchProfile/services/churchProfileService";
import { logger } from "@/shared/lib/logger";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock("@/features/churchProfile/services/churchProfileService", () => ({ getPublicChurchProfile: vi.fn() }));

const PROFILE = {
  name: "Kima", logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null,
  instagramUrl: "https://instagram.com/kima", facebookUrl: null, websiteUrl: null, whatsappNumber: null,
};

describe("GET /api/v1/church-profile", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getPublicChurchProfile).mockResolvedValue(PROFILE);
  });

  it("returns the profile with a 60 second shared cache", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("public, s-maxage=60");
    expect(await response.json()).toEqual({ data: PROFILE });
    expect(connection).toHaveBeenCalled();
  });

  it("answers a logged 500 without a cache header when the row is missing", async () => {
    vi.mocked(getPublicChurchProfile).mockRejectedValue(new Error("The church_profiles row is missing"));

    const response = await GET();

    expect(response.status).toBe(500);
    expect(response.headers.get("Cache-Control")).toBeNull();
    expect((await response.json()).error.message).toBe("Terjadi kesalahan pada server");
    expect(logger.error).toHaveBeenCalled();
  });
});
