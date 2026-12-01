// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchChurchProfile, saveChurchProfile } from "@/features/churchProfile/data/churchProfileApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { ChurchProfileScreen } from "./ChurchProfileScreen";

vi.mock("@/features/churchProfile/data/churchProfileApiClient", () => ({
  fetchChurchProfile: vi.fn(),
  saveChurchProfile: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const PROFILE = {
  name: "Kima", logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null, instagramUrl: null,
  facebookUrl: null, websiteUrl: null, whatsappNumber: null, updatedAt: "2026-12-01T01:00:00.000Z",
};

describe("ChurchProfileScreen", () => {
  beforeEach(() => vi.mocked(fetchChurchProfile).mockResolvedValue(PROFILE));
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the Identitas and Tautan cards and when it was last changed, in Jakarta time", async () => {
    render(<ChurchProfileScreen />);

    expect(await screen.findByDisplayValue("Kima")).toBeTruthy();
    expect(screen.getByText("Identitas")).toBeTruthy();
    expect(screen.getByText("Tautan")).toBeTruthy();
    for (const label of ["Nama", "Alamat", "Link Google Maps", "YouTube", "Instagram", "Facebook", "Website", "WhatsApp"]) {
      expect(screen.getByLabelText(label)).toBeTruthy();
    }
    expect(screen.getByText(/Terakhir diubah 1 Des 2026.*08\.00/)).toBeTruthy();
  });

  it("shows the server's error under the field it belongs to (AC-4)", async () => {
    const fields = { youtubeUrl: "Link harus https YouTube" };
    vi.mocked(saveChurchProfile).mockRejectedValue(new ApiError({ status: 400, code: "x", message: "x", fields }));
    render(<ChurchProfileScreen />);
    fireEvent.change(await screen.findByLabelText("YouTube"), { target: { value: "https://evil.com/x" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));

    await waitFor(() => expect(screen.getByText("Link harus https YouTube")).toBeTruthy());
    expect(saveChurchProfile).toHaveBeenCalledWith(expect.objectContaining({ youtubeUrl: "https://evil.com/x" }));
    expect(screen.getByLabelText("YouTube").getAttribute("aria-invalid")).toBe("true");
  });

  it("shows a load error with retry", async () => {
    vi.mocked(fetchChurchProfile).mockRejectedValueOnce(new Error("Terjadi kesalahan pada server"));
    render(<ChurchProfileScreen />);

    fireEvent.click(await screen.findByRole("button", { name: "Coba lagi" }));
    expect(await screen.findByDisplayValue("Kima")).toBeTruthy();
  });
});
