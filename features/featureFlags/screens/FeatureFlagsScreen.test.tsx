// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAdminFlags, updateAdminFlag } from "@/features/featureFlags/data/featureFlagsApiClient";
import { FeatureFlagsScreen } from "./FeatureFlagsScreen";

vi.mock("@/features/featureFlags/data/featureFlagsApiClient", () => ({ fetchAdminFlags: vi.fn(), updateAdminFlag: vi.fn() }));

const base = { description: "Tab Giving", updatedAt: "2026-12-01T01:00:00.000Z" };
const GIVING = { ...base, key: "persembahan", label: "Persembahan", isEnabled: true, updatedBy: "a@b.id" };
const CONTACTS = { ...base, key: "contacts", label: "Contacts", isEnabled: true, updatedBy: null };

describe("FeatureFlagsScreen", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists each flag with who changed it last, in Jakarta time", async () => {
    vi.mocked(fetchAdminFlags).mockResolvedValue([GIVING, CONTACTS]);
    render(<FeatureFlagsScreen />);

    await waitFor(() => expect(screen.getByRole("switch", { name: "Persembahan" })).toBeTruthy());
    expect(screen.getByText(/Terakhir diubah 1 Des 2026.*08\.00.* oleh a@b\.id/)).toBeTruthy();
    expect(screen.getByText("Belum pernah diubah")).toBeTruthy();
  });

  it("confirms before disabling", async () => {
    vi.mocked(fetchAdminFlags).mockResolvedValue([GIVING]);
    vi.mocked(updateAdminFlag).mockResolvedValue({ ...GIVING, isEnabled: false });
    render(<FeatureFlagsScreen />);
    fireEvent.click(await screen.findByRole("switch", { name: "Persembahan" }));

    expect(screen.getByText("Fitur ini akan disembunyikan dari aplikasi dalam beberapa menit.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Matikan" }));
    await waitFor(() => expect(updateAdminFlag).toHaveBeenCalledWith("persembahan", false));
  });
});
