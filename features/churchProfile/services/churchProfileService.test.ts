import { beforeEach, describe, expect, it, vi } from "vitest";
import { ValidationError } from "@/shared/lib/errors";
import * as repository from "@/features/churchProfile/data/churchProfileRepository";
import * as service from "./churchProfileService";

vi.mock("@/features/churchProfile/data/churchProfileRepository", () => ({
  findProfile: vi.fn(),
  updateProfile: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const EMPTY_LINKS = {
  logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null, instagramUrl: null,
  facebookUrl: null, websiteUrl: null, whatsappNumber: null,
};
const STORED = { name: "Kima", ...EMPTY_LINKS };
const ADMIN_PROFILE = { ...STORED, updatedAt: "2026-12-01T01:00:00.000Z" };

async function fieldsOf(promise: Promise<unknown>) {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ValidationError);
  return (error as ValidationError).fields;
}

describe("churchProfileService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(repository.findProfile).mockResolvedValue(ADMIN_PROFILE);
    vi.mocked(repository.updateProfile).mockResolvedValue(ADMIN_PROFILE);
  });

  it("gives the public profile without updatedAt", async () => {
    await expect(service.getPublicChurchProfile()).resolves.toEqual(STORED);
  });

  it("gives the admin profile with updatedAt", async () => {
    await expect(service.getAdminChurchProfile()).resolves.toEqual(ADMIN_PROFILE);
  });

  it("fails loudly when the migration's row is missing", async () => {
    vi.mocked(repository.findProfile).mockResolvedValue(null);

    await expect(service.getPublicChurchProfile()).rejects.toThrow(/church_profiles/);
    await expect(service.getAdminChurchProfile()).rejects.toThrow(/church_profiles/);
  });

  it("stores the WhatsApp number as +62… (AC-5)", async () => {
    await service.updateChurchProfile({ ...STORED, name: " Kima ", whatsappNumber: "0812-3456-7890" });

    expect(repository.updateProfile).toHaveBeenCalledWith({ ...STORED, whatsappNumber: "+6281234567890" });
  });

  it("stores a cleared link as null (AC-3)", async () => {
    await expect(service.updateChurchProfile({ ...STORED, facebookUrl: null })).resolves.toEqual(ADMIN_PROFILE);
    expect(repository.updateProfile).toHaveBeenCalledWith(expect.objectContaining({ facebookUrl: null }));
  });

  it.each([
    [{ name: "" }, "name"],
    [{ youtubeUrl: "https://evil.com/x" }, "youtubeUrl"],
    [{ websiteUrl: "http://kima.or.id" }, "websiteUrl"],
  ])("answers 400 for %o without writing (AC-4, AC-6)", async (change, field) => {
    expect(Object.keys((await fieldsOf(service.updateChurchProfile({ ...STORED, ...change }))) ?? {})).toEqual([field]);
    expect(repository.updateProfile).not.toHaveBeenCalled();
  });

  it.each([null, undefined, "x", []])("answers 400 for the body %j", async (body) => {
    await expect(service.updateChurchProfile(body)).rejects.toBeInstanceOf(ValidationError);
  });

  it("fails loudly when there is no row to update", async () => {
    vi.mocked(repository.updateProfile).mockResolvedValue(null);
    await expect(service.updateChurchProfile(STORED)).rejects.toThrow(/church_profiles/);
  });
});
