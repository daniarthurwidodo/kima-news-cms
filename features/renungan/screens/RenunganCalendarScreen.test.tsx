// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/renungan/data/renunganApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { RenunganCalendarScreen } from "./RenunganCalendarScreen";

vi.mock("@/features/renungan/data/renunganApiClient", () => ({
  fetchMonth: vi.fn(),
  createRenungan: vi.fn(),
  updateRenungan: vi.fn(),
  deleteRenungan: vi.fn(),
}));

const row = (date: string, judul: string) => ({
  id: date, date, judul, ayat: "Yohanes 3:16", isiAyat: "Isi", deskripsi: "Teks", imageUrl: null,
});
const day = (label: RegExp) => screen.getByRole("button", { name: label });
const waitForMonth = () => waitFor(() => expect(day(/10 Desember 2026/).hasAttribute("disabled")).toBe(false));

async function renderLoaded() {
  render(<RenunganCalendarScreen today="2026-12-01" />);
  await waitForMonth();
}

describe("RenunganCalendarScreen", () => {
  beforeEach(() => {
    vi.mocked(api.fetchMonth).mockImplementation(async (month) =>
      month === "2026-12" ? [row("2026-12-01", "Hari Ini"), row("2026-12-20", "Masa Depan")] : [],
    );
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the current month in Indonesian with Monday first", async () => {
    await renderLoaded();
    expect(screen.getByText("Desember 2026")).toBeTruthy();
    expect(screen.getAllByRole("columnheader", { hidden: true })[0].getAttribute("aria-label")).toBe("Senin");
    expect(api.fetchMonth).toHaveBeenCalledWith("2026-12");
  });

  it("marks every day with a renungan, future days included", async () => {
    await renderLoaded();
    expect(day(/1 Desember 2026.*sudah ada renungan/)).toBeTruthy();
    expect(day(/20 Desember 2026.*sudah ada renungan/)).toBeTruthy();
    expect(day(/10 Desember 2026/).getAttribute("aria-label")).not.toContain("sudah ada renungan");
  });

  it("loads another month", async () => {
    await renderLoaded();
    fireEvent.click(screen.getByRole("button", { name: "Bulan berikutnya" }));

    await waitFor(() => expect(api.fetchMonth).toHaveBeenCalledWith("2027-01"));
    expect(screen.getByText("Januari 2027")).toBeTruthy();
  });

  it("opens the saved renungan of a day", async () => {
    await renderLoaded();
    fireEvent.click(day(/20 Desember 2026/));

    expect(screen.getByRole("dialog", { name: /Minggu, 20 Desember 2026/ })).toBeTruthy();
    expect(screen.getByLabelText("Judul")).toHaveProperty("value", "Masa Depan");
    expect(screen.getByRole("button", { name: "Hapus" })).toBeTruthy();
  });

  it("opens an empty form for a free day and shows the server's field error", async () => {
    vi.mocked(api.createRenungan).mockImplementation(async () => {
      throw new ApiError({ status: 400, code: "VALIDATION_ERROR", message: "x", fields: { judul: "Wajib diisi" } });
    });
    await renderLoaded();
    fireEvent.click(day(/10 Desember 2026/));

    expect(screen.getByLabelText("Judul")).toHaveProperty("value", "");
    expect(screen.queryByRole("button", { name: "Hapus" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));
    await waitFor(() => expect(screen.getByText("Wajib diisi")).toBeTruthy());
  });

  it("confirms before deleting, then reloads the month", async () => {
    await renderLoaded();
    fireEvent.click(day(/20 Desember 2026/));
    fireEvent.click(screen.getByRole("button", { name: "Hapus" }));

    expect(api.deleteRenungan).not.toHaveBeenCalled();
    const confirm = screen.getAllByRole("button", { name: "Hapus" }).at(-1) as HTMLElement;
    fireEvent.click(confirm);
    await waitFor(() => expect(api.deleteRenungan).toHaveBeenCalledWith("2026-12-20"));
    await waitFor(() => expect(api.fetchMonth).toHaveBeenCalledTimes(2));
  });

  it("offers a retry when the month cannot be loaded", async () => {
    vi.mocked(api.fetchMonth).mockImplementation(async () => {
      throw new Error("Terjadi kesalahan pada server");
    });
    render(<RenunganCalendarScreen today="2026-12-01" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Coba lagi" })).toBeTruthy());
  });
});
