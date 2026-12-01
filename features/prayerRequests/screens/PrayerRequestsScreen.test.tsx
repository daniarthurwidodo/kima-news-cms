// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  removePrayerRequest,
  updatePrayerRequestStatus,
} from "@/features/prayerRequests/data/prayerRequestsApiClient";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { PrayerRequestsScreen } from "./PrayerRequestsScreen";

vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));
vi.mock("@/features/prayerRequests/data/prayerRequestsApiClient", () => ({
  PRAYER_REQUESTS_ENDPOINT: "/api/v1/admin/prayer-requests",
  updatePrayerRequestStatus: vi.fn(),
  removePrayerRequest: vi.fn(),
}));

const NEW_REQUEST = {
  id: "5",
  judul: "Kesembuhan ibu",
  deskripsi: "Mohon doa untuk kesembuhan ibu saya yang sedang dirawat",
  status: "new",
  createdAt: "2026-12-01T01:00:00.000Z",
  updatedAt: "2026-12-01T01:00:00.000Z",
};
const META = { page: 1, pageSize: 20, total: 1 };

describe("PrayerRequestsScreen", () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [NEW_REQUEST], meta: META });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists requests with the Jakarta time and status badge", async () => {
    render(<PrayerRequestsScreen />);
    expect(await screen.findByText("Kesembuhan ibu")).toBeTruthy();
    expect(screen.getByText(/1 Des 2026.*08\.00/)).toBeTruthy();
    expect(within(screen.getByRole("table")).getByText("Baru")).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/prayer-requests?page=1");
  });

  it("filters by status from the tabs (AC-6)", async () => {
    render(<PrayerRequestsScreen />);
    await screen.findByText("Kesembuhan ibu");
    fireEvent.click(screen.getByRole("tab", { name: "Sudah didoakan" }));
    await waitFor(() =>
      expect(apiRequest).toHaveBeenLastCalledWith("/api/v1/admin/prayer-requests?page=1&status=prayed"),
    );
  });

  it("opens the full text in a dialog", async () => {
    render(<PrayerRequestsScreen />);
    fireEvent.click(await screen.findByRole("button", { name: /Mohon doa untuk kesembuhan/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(NEW_REQUEST.deskripsi)).toBeTruthy();
  });

  it("marks a request as prayed and reloads (AC-7)", async () => {
    vi.mocked(updatePrayerRequestStatus).mockResolvedValue({ ...NEW_REQUEST, status: "prayed" });
    render(<PrayerRequestsScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Tandai sudah didoakan: Kesembuhan ibu" }));

    await waitFor(() => expect(updatePrayerRequestStatus).toHaveBeenCalledWith("5", "prayed"));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("deletes only after confirming (AC-8)", async () => {
    vi.mocked(removePrayerRequest).mockResolvedValue();
    render(<PrayerRequestsScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Kesembuhan ibu" }));
    expect(removePrayerRequest).not.toHaveBeenCalled();

    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));
    await waitFor(() => expect(removePrayerRequest).toHaveBeenCalledWith("5"));
  });

  it("reloads the list when the request is already gone", async () => {
    vi.mocked(updatePrayerRequestStatus).mockRejectedValue(
      new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }),
    );
    render(<PrayerRequestsScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Tandai sudah didoakan: Kesembuhan ibu" }));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });
});
