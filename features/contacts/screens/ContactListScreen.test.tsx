// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createContact, deleteContact } from "@/features/contacts/data/contactApiClient";
import { apiRequest } from "@/shared/data/apiClient";
import { ContactListScreen } from "./ContactListScreen";

vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));
vi.mock("@/features/contacts/data/contactApiClient", () => ({
  CONTACTS_ENDPOINT: "/api/v1/admin/contacts",
  createContact: vi.fn(),
  updateContact: vi.fn(),
  deleteContact: vi.fn(),
}));

const ROW = {
  id: "1", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 3, isListed: true,
  photoUrl: "/uploads/budi.png",
};
const HIDDEN_ROW = { ...ROW, id: "2", name: "Citra Dewi", isListed: false, photoUrl: null };
const META = { page: 1, pageSize: 20, total: 1 };

describe("ContactListScreen", () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW], meta: META });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists name, role, formatted number and sort order", async () => {
    render(<ContactListScreen />);

    expect(await screen.findByText("Budi")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Contacts" })).toBeTruthy();
    expect(screen.getByText("Gembala")).toBeTruthy();
    expect(screen.getByText("0812-3456-7890")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();
    ["Nama", "Peran", "No HP", "Urutan", "Tampil"].forEach((header) =>
      expect(screen.getByRole("columnheader", { name: header })).toBeTruthy(),
    );
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/contacts?page=1");
  });

  it("shows whether each contact is listed (AC-8)", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW, HIDDEN_ROW], meta: { ...META, total: 2 } });
    render(<ContactListScreen />);

    expect(within((await screen.findByText("Budi")).closest("tr")!).getByText("Ya")).toBeTruthy();
    expect(within(screen.getByText("Citra Dewi").closest("tr")!).getByText("Tidak")).toBeTruthy();
  });

  it("shows a round photo thumbnail, or initials without a photo", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW, HIDDEN_ROW], meta: { ...META, total: 2 } });
    render(<ContactListScreen />);

    const budiRow = (await screen.findByText("Budi")).closest("tr")!;
    expect(within(budiRow).getByRole("img", { name: "Foto Budi" }).getAttribute("src")).toContain("budi.png");
    expect(within(screen.getByText("Citra Dewi").closest("tr")!).getByText("CD")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Foto" })).toBeTruthy();
  });

  it("shows the empty state", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [], meta: { ...META, total: 0 } });
    render(<ContactListScreen />);

    expect(await screen.findByText("Belum ada kontak")).toBeTruthy();
  });

  it("searches by name or role", async () => {
    render(<ContactListScreen />);
    await screen.findByText("Budi");

    fireEvent.change(screen.getByLabelText("Cari"), { target: { value: "gembala" } });

    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/api/v1/admin/contacts?page=1&q=gembala"));
  });

  it("creates a contact from the sheet", async () => {
    render(<ContactListScreen />);
    await screen.findByText("Budi");

    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah kontak" });
    fireEvent.change(within(dialog).getByLabelText("Nama"), { target: { value: "Ani" } });
    fireEvent.change(within(dialog).getByLabelText("Peran"), { target: { value: "Sekretariat" } });
    fireEvent.change(within(dialog).getByLabelText("No HP"), { target: { value: "0812-3456-7890" } });
    fireEvent.change(within(dialog).getByLabelText("Urutan"), { target: { value: "1" } });
    const listedSwitch = within(dialog).getByRole("switch", { name: "Tampilkan di tab Kontak" });
    expect(listedSwitch.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(listedSwitch);
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(createContact).toHaveBeenCalledWith({
        name: "Ani", role: "Sekretariat", mobileNumber: "0812-3456-7890", sortOrder: 1, isListed: false,
        photoUrl: null,
      }),
    );
  });

  it("opens the saved row in the sheet", async () => {
    render(<ContactListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Ubah Budi" }));

    const dialog = await screen.findByRole("dialog", { name: "Ubah kontak" });
    expect(within(dialog).getByLabelText("Nama")).toHaveProperty("value", "Budi");
    expect(within(dialog).getByLabelText("Urutan")).toHaveProperty("value", "3");
    expect(within(dialog).getByRole("img", { name: "Pratinjau gambar" }).getAttribute("src")).toContain("budi.png");
    expect(within(dialog).getByRole("button", { name: "Hapus foto" })).toBeTruthy();
  });

  it("deletes only after confirming, then reloads", async () => {
    render(<ContactListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Budi" }));
    expect(deleteContact).not.toHaveBeenCalled();

    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(deleteContact).toHaveBeenCalledWith("1"));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("still reloads when the delete fails", async () => {
    vi.mocked(deleteContact).mockRejectedValue(new Error("Data tidak ditemukan"));
    render(<ContactListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Budi" }));
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("offers a retry when the list cannot be loaded", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("Terjadi kesalahan pada server"));
    render(<ContactListScreen />);

    expect(await screen.findByRole("button", { name: "Coba lagi" })).toBeTruthy();
  });
});
