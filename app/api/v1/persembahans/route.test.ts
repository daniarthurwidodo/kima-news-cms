import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listPublicPersembahans } from "@/features/persembahan/services/persembahanService";
import { FeatureDisabledError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/persembahan/services/persembahanService", () => ({ listPublicPersembahans: vi.fn() }));

const ITEM = {
  id: "1", jenis: "Persepuluhan", pic: { name: "Sari", mobileNumber: "+6281234567890" }, accountNumber: "1234567890",
  bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 1,
};

describe("GET /api/v1/persembahans", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listPublicPersembahans).mockResolvedValue([ITEM]);
  });

  it("returns the whole list without page meta", async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM] });
  });

  it("answers 403 when the feature is off, before touching the service", async () => {
    vi.mocked(assertFeatureEnabled).mockRejectedValue(new FeatureDisabledError());

    const response = await GET();

    expect(response.status).toBe(403);
    expect((await response.json()).error.code).toBe("FEATURE_DISABLED");
    expect(assertFeatureEnabled).toHaveBeenCalledWith("persembahan");
    expect(listPublicPersembahans).not.toHaveBeenCalled();
  });
});
