// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createKomsel, deleteKomsel } from "@/features/komsel/data/komselApiClient";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { fetchContactOptions } from "@/shared/data/contactOptionsApiClient";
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
vi.mock("@/shared/data/contactOptionsApiClient", () => ({ fetchContactOptions: vi.fn() }));

const ROW = {
  id: "1", code: "KS-01", name: "Komsel Barat", location: "Jakarta Barat",
  picContactId: "7", pic: { name: "Budi", mobileNumber: "+6281234567890" },
};
const ORPHANED_ROW = { ...ROW, id: "2", name: "Komsel Timur", picContactId: null, pic: null };
const CONTACT_OPTIONS = [
  { id: "7", name: "Budi", role: "Gembala" },
  { id: "8", name: "Sari", role: "Penatua" },
];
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
    vi.mocked(fetchContactOptions).mockResolvedValue(CONTACT_OPTIONS);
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

  it("shows a dash in the PIC column when the contact was deleted (AC-11)", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ORPHANED_ROW], meta: META });
    render(<KomselListScreen />);

    const row = (await screen.findByText("Komsel Timur")).closest("tr") as HTMLElement;
    expect(within(row).getByText("—")).toBeTruthy();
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
    await within(dialog).findByRole("option", { name: "Sari — Penatua" });
    fireEvent.change(within(dialog).getByLabelText("PIC"), { target: { value: "8" } });
    fireEvent.change(within(dialog).getByLabelText("Lokasi"), { target: { value: "Jakarta Timur" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(createKomsel).toHaveBeenCalledWith({ code: "KS-02", name: "Komsel Timur", picContactId: "8", location: "Jakarta Timur" }),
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
    await within(dialog).findByRole("option", { name: "Budi — Gembala" });
    expect(within(dialog).getByLabelText("PIC")).toHaveProperty("value", "7");
  });

  it("leaves the PIC empty when editing a komsel whose contact was deleted", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ORPHANED_ROW], meta: META });
    render(<KomselListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Ubah Komsel Timur" }));

    const dialog = await screen.findByRole("dialog", { name: "Ubah komsel" });
    await within(dialog).findByRole("option", { name: "Budi — Gembala" });
    expect(within(dialog).getByLabelText("PIC")).toHaveProperty("value", "");
  });

  it("says so in the PIC field when the contacts cannot be loaded", async () => {
    vi.mocked(fetchContactOptions).mockRejectedValue(new Error("Gagal memuat kontak"));
    const dialog = await openCreateSheet();

    expect(await within(dialog).findByText("Gagal memuat kontak")).toBeTruthy();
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
