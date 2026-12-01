// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAdminFlags, updateAdminFlag } from "@/features/featureFlags/data/featureFlagsApiClient";
import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";
import { useFeatureFlags } from "./useFeatureFlags";

vi.mock("@/features/featureFlags/data/featureFlagsApiClient", () => ({ fetchAdminFlags: vi.fn(), updateAdminFlag: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FLAG: FeatureFlag = { key: "persembahan", label: "Persembahan", description: "Tab Giving", isEnabled: true, updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: null };
const OFF = { ...FLAG, isEnabled: false, updatedBy: "a@b.id" };

async function renderLoaded(flag = FLAG) {
  vi.mocked(fetchAdminFlags).mockResolvedValue([flag]);
  const rendered = renderHook(() => useFeatureFlags());
  await waitFor(() => expect(rendered.result.current.isLoading).toBe(false));
  return rendered;
}

describe("useFeatureFlags", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(cleanup);

  it("asks for confirmation before turning a flag off", async () => {
    const { result } = await renderLoaded();
    await act(() => result.current.requestChange(FLAG, false));

    expect(result.current.pendingDisable).toEqual(FLAG);
    expect(updateAdminFlag).not.toHaveBeenCalled();
    expect(result.current.flags[0].isEnabled).toBe(true);
  });

  it("turns off after confirmation and shows who changed it", async () => {
    vi.mocked(updateAdminFlag).mockResolvedValue(OFF);
    const { result } = await renderLoaded();
    await act(() => result.current.requestChange(FLAG, false));
    await act(() => result.current.confirmDisable());

    expect(updateAdminFlag).toHaveBeenCalledWith("persembahan", false);
    expect(result.current.flags).toEqual([OFF]);
    expect(result.current.pendingDisable).toBeNull();
    expect(toast.success).toHaveBeenCalled();
  });

  it("changes nothing when the confirmation is cancelled", async () => {
    const { result } = await renderLoaded();
    await act(() => result.current.requestChange(FLAG, false));
    act(() => result.current.cancelDisable());

    expect(result.current.pendingDisable).toBeNull();
    expect(updateAdminFlag).not.toHaveBeenCalled();
  });

  it("turns on at once, without confirmation", async () => {
    vi.mocked(updateAdminFlag).mockResolvedValue(FLAG);
    const { result } = await renderLoaded(OFF);
    await act(() => result.current.requestChange(OFF, true));

    expect(result.current.pendingDisable).toBeNull();
    expect(updateAdminFlag).toHaveBeenCalledWith("persembahan", true);
  });

  it("updates optimistically, then rolls back when saving fails", async () => {
    let rejectSave: (error: Error) => void = () => {};
    vi.mocked(updateAdminFlag).mockReturnValue(new Promise((_resolve, reject) => (rejectSave = reject)));
    const { result } = await renderLoaded(OFF);
    act(() => void result.current.requestChange(OFF, true));

    expect(result.current.flags[0].isEnabled).toBe(true);
    expect(result.current.savingKeys).toContain("persembahan");

    await act(async () => rejectSave(new Error("Gagal menyimpan")));
    expect(result.current.flags).toEqual([OFF]);
    expect(result.current.savingKeys).toEqual([]);
    expect(toast.error).toHaveBeenCalledWith("Gagal menyimpan");
  });

  it("exposes a load error and retries", async () => {
    vi.mocked(fetchAdminFlags).mockImplementation(async () => {
      throw new Error("Terjadi kesalahan pada server");
    });
    const { result } = renderHook(() => useFeatureFlags());
    await waitFor(() => expect(result.current.errorMessage).toBe("Terjadi kesalahan pada server"));

    vi.mocked(fetchAdminFlags).mockResolvedValue([FLAG]);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.flags).toEqual([FLAG]));
    expect(result.current.errorMessage).toBeNull();
  });
});
