import { describe, expect, it, vi } from "vitest";
import { getPublicFlags } from "@/features/featureFlags/services/featureFlagService";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ getPublicFlags: vi.fn() }));

describe("GET /api/v1/feature-flags", () => {
  it("returns the flag map with a 30 second shared cache", async () => {
    vi.mocked(getPublicFlags).mockResolvedValue({
      renungan: true, prayer_request: true, komsel: true, persembahan: false, resources: true, contacts: true,
    });
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("public, s-maxage=30");
    expect((await response.json()).data.persembahan).toBe(false);
  });
});
