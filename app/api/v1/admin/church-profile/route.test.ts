import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { getAdminChurchProfile, updateChurchProfile } from "@/features/churchProfile/services/churchProfileService";
import { UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { GET, PUT } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/churchProfile/services/churchProfileService", () => ({
  getAdminChurchProfile: vi.fn(),
  updateChurchProfile: vi.fn(),
}));

const PROFILE = {
  name: "Kima", logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null, instagramUrl: null,
  facebookUrl: null, websiteUrl: null, whatsappNumber: "+6281234567890", updatedAt: "2026-12-01T01:00:00.000Z",
};
const BODY = JSON.stringify({ ...PROFILE, updatedAt: undefined, whatsappNumber: "0812-3456-7890" });
const URL_PATH = "http://test/api/v1/admin/church-profile";
const get = () => GET(new Request(URL_PATH));
const put = (body = BODY) => PUT(new Request(URL_PATH, { method: "PUT", body }));

describe("/api/v1/admin/church-profile", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(getAdminChurchProfile).mockResolvedValue(PROFILE);
    vi.mocked(updateChurchProfile).mockResolvedValue(PROFILE);
  });

  it("GET returns the profile with updatedAt", async () => {
    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: PROFILE });
  });

  it("PUT returns the updated profile", async () => {
    const response = await put();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: PROFILE });
    expect(updateChurchProfile).toHaveBeenCalledWith(JSON.parse(BODY));
  });

  it("PUT answers 400 with the field errors", async () => {
    vi.mocked(updateChurchProfile).mockRejectedValue(new ValidationError(undefined, { name: "Wajib diisi" }));

    const response = await put();

    expect(response.status).toBe(400);
    expect((await response.json()).error.fields).toEqual({ name: "Wajib diisi" });
  });

  it("PUT answers 400 for malformed JSON before calling the service", async () => {
    expect((await put("{")).status).toBe(400);
    expect(updateChurchProfile).not.toHaveBeenCalled();
  });

  it("answers 401 without a session, before touching the service (AC-9)", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    expect((await get()).status).toBe(401);
    expect((await put()).status).toBe(401);
    expect(getAdminChurchProfile).not.toHaveBeenCalled();
    expect(updateChurchProfile).not.toHaveBeenCalled();
  });
});
