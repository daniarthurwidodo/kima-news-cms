import { connection } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listPublicContacts } from "@/features/contacts/services/contactService";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { FeatureDisabledError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/contacts/services/contactService", () => ({ listPublicContacts: vi.fn() }));

const ITEM = { id: "1", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 0, photoUrl: "/uploads/budi.png" };
const get = () => GET();

describe("GET /api/v1/contacts", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(listPublicContacts).mockResolvedValue([ITEM]);
  });

  it("returns the whole list without page meta", async () => {
    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [ITEM] });
    expect(connection).toHaveBeenCalled();
  });

  it("returns an empty list", async () => {
    vi.mocked(listPublicContacts).mockResolvedValue([]);
    expect(await (await get()).json()).toEqual({ data: [] });
  });

  it("answers 403 when the feature is off, before touching the service", async () => {
    vi.mocked(assertFeatureEnabled).mockRejectedValue(new FeatureDisabledError());

    const response = await get();

    expect(response.status).toBe(403);
    expect((await response.json()).error.code).toBe("FEATURE_DISABLED");
    expect(assertFeatureEnabled).toHaveBeenCalledWith("contacts");
    expect(listPublicContacts).not.toHaveBeenCalled();
  });
});
