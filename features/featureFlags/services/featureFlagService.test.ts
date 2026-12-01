import { beforeEach, describe, expect, it, vi } from "vitest";
import { findAllFlags, updateFlagEnabled } from "@/features/featureFlags/data/featureFlagRepository";
import { FeatureDisabledError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import {
  assertFeatureEnabled,
  clearFlagCache,
  getPublicFlags,
  listFlags,
  setFlag,
} from "./featureFlagService";

vi.mock("@/features/featureFlags/data/featureFlagRepository", () => ({
  findAllFlags: vi.fn(),
  updateFlagEnabled: vi.fn(),
}));
vi.mock("@/shared/lib/logger", () => ({ logger: { info: vi.fn() } }));

const row = (key: string, isEnabled: boolean) => ({
  key,
  label: key,
  description: "d",
  isEnabled,
  updatedAt: "2026-12-01T00:00:00.000Z",
  updatedBy: null,
});

describe("featureFlagService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    clearFlagCache();
    vi.mocked(findAllFlags).mockResolvedValue([row("persembahan", false), row("contacts", true), row("unknown", false)]);
    vi.mocked(updateFlagEnabled).mockResolvedValue(true);
  });

  it("returns every known flag, defaulting a missing one to on and ignoring unknown keys", async () => {
    await expect(getPublicFlags()).resolves.toEqual({
      renungan: true,
      prayer_request: true,
      komsel: true,
      persembahan: false,
      resources: true,
      contacts: true,
    });
  });

  it("blocks a disabled feature only", async () => {
    await expect(assertFeatureEnabled("persembahan")).rejects.toBeInstanceOf(FeatureDisabledError);
    await expect(assertFeatureEnabled("contacts")).resolves.toBeUndefined();
  });

  it("caches the flags for 30 seconds", async () => {
    await getPublicFlags();
    vi.advanceTimersByTime(29_999);
    await getPublicFlags();
    expect(findAllFlags).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    await getPublicFlags();
    expect(findAllFlags).toHaveBeenCalledTimes(2);
  });

  it("records the admin, clears the cache and returns the updated row", async () => {
    await getPublicFlags();
    vi.mocked(findAllFlags).mockResolvedValue([row("persembahan", true)]);

    await expect(setFlag("persembahan", { isEnabled: true }, "7")).resolves.toMatchObject({ isEnabled: true });
    expect(updateFlagEnabled).toHaveBeenCalledWith({ key: "persembahan", isEnabled: true, adminUserId: "7" });
    await expect(assertFeatureEnabled("persembahan")).resolves.toBeUndefined();
  });

  it("does not let a load that started before a toggle refill the cache with old values", async () => {
    let finishSlowLoad: (rows: ReturnType<typeof row>[]) => void = () => {};
    vi.mocked(findAllFlags).mockReturnValueOnce(new Promise((resolve) => (finishSlowLoad = resolve)));
    const slowRead = getPublicFlags();
    clearFlagCache();
    finishSlowLoad([row("contacts", false)]);
    await slowRead;

    await expect(assertFeatureEnabled("contacts")).resolves.toBeUndefined();
  });

  it("answers 404 for a key without a row", async () => {
    vi.mocked(updateFlagEnabled).mockResolvedValue(false);
    await expect(setFlag("nope", { isEnabled: true }, "7")).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each([{}, { isEnabled: "false" }, { isEnabled: 0 }, null])("rejects the body %o", async (body) => {
    await expect(setFlag("contacts", body, "7")).rejects.toBeInstanceOf(ValidationError);
    expect(updateFlagEnabled).not.toHaveBeenCalled();
  });

  it("lists the full rows without caching", async () => {
    await listFlags();
    await listFlags();
    expect(findAllFlags).toHaveBeenCalledTimes(2);
  });
});
