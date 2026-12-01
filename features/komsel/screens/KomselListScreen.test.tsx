// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createKomsel, deleteKomsel } from "@/features/komsel/data/komselApiClient";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { KomselListScreen } from "./KomselListScreen";

vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));
vi.mock("@/features/komsel/data/komselApiClient", () => ({
  KOMSELS_ENDPOINT: "/api/v1/admin/komsels",
  createKomsel: vi.fn(),
  updateKomsel: vi.fn(),
  deleteKomsel: vi.fn(),
}));

const ROW = { id: "1", code: "KS-01", name: "Komsel Barat", pic: "Budi", location: "Jakarta Barat" };
const META = { page: 1, pageSize: 20, total: 1 };

async function openCreateSheet() {
  render(<KomselListScreen />);
  await screen.findByText("Komsel Barat");
  fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
  return screen.findByRole("dialog", { name: "Tambah komsel" });
}

describe("KomselListScreen", () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW], meta: META });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists code, name, PIC and location", async () => {
    render(<KomselListScreen />);

    expect(await screen.findByText("Komsel Barat")).toBeTruthy();
    for (const header of ["Kode", "Nama", "PIC", "Lokasi"]) expect(screen.getByRole("columnheader", { name: header })).toBeTruthy();
    for (const value of ["KS-01", "Budi", "Jakarta Barat"]) expect(screen.getByText(value)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Komsel" })).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/komsels?page=1");
  });

  it("searches through the API (AC-6)", async () => {
    render(<KomselListScreen />);
    await screen.findByText("Komsel Barat");

    fireEvent.change(screen.getByLabelText("Cari"), { target: { value: "barat" } });

    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/api/v1/admin/komsels?page=1&q=barat"));
  });

  it("creates a komsel from the sheet", async () => {
    const dialog = await openCreateSheet();

    fireEvent.change(within(dialog).getByLabelText("Kode"), { target: { value: " ks-02 " } });
    fireEvent.change(within(dialog).getByLabelText("Nama"), { target: { value: "Komsel Timur" } });
    fireEvent.change(within(dialog).getByLabelText("PIC"), { target: { value: "Sari" } });
    fireEvent.change(within(dialog).getByLabelText("Lokasi"), { target: { value: "Jakarta Timur" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(createKomsel).toHaveBeenCalledWith({ code: "KS-02", name: "Komsel Timur", pic: "Sari", location: "Jakarta Timur" }),
    );
  });

  it("shows a taken code under the code field (AC-3)", async () => {
    vi.mocked(createKomsel).mockRejectedValue(
      new ApiError({ status: 409, code: "CONFLICT", message: "Kode sudah dipakai", fields: { code: "Kode sudah dipakai" } }),
    );
    const dialog = await openCreateSheet();

    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    expect(await within(dialog).findByText("Kode sudah dipakai")).toBeTruthy();
    expect(within(dialog).getByLabelText("Kode").getAttribute("aria-invalid")).toBe("true");
  });

  it("opens the saved row in the sheet", async () => {
    render(<KomselListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Ubah Komsel Barat" }));

    const dialog = await screen.findByRole("dialog", { name: "Ubah komsel" });
    expect(within(dialog).getByLabelText("Kode")).toHaveProperty("value", "KS-01");
    expect(within(dialog).getByLabelText("Lokasi")).toHaveProperty("value", "Jakarta Barat");
  });

  it("deletes only after confirming, then reloads", async () => {
    render(<KomselListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Komsel Barat" }));
    expect(deleteKomsel).not.toHaveBeenCalled();

    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(deleteKomsel).toHaveBeenCalledWith("1"));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("offers a retry when the list cannot be loaded", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("Terjadi kesalahan pada server"));
    render(<KomselListScreen />);

    expect(await screen.findByRole("button", { name: "Coba lagi" })).toBeTruthy();
  });
});
