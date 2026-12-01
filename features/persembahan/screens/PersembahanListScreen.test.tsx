// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPersembahan, deletePersembahan } from "@/features/persembahan/data/persembahanApiClient";
import { apiRequest } from "@/shared/data/apiClient";
import { PersembahanListScreen } from "./PersembahanListScreen";

vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));
vi.mock("@/features/persembahan/data/persembahanApiClient", () => ({
  PERSEMBAHANS_ENDPOINT: "/api/v1/admin/persembahans",
  createPersembahan: vi.fn(),
  updatePersembahan: vi.fn(),
  deletePersembahan: vi.fn(),
}));

const ROW = {
  id: "1", jenis: "Persepuluhan", pic: "Budi", picPhone: "+6281234567890", accountNumber: "1234567890",
  bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 2,
};
const META = { page: 1, pageSize: 20, total: 1 };
const LABELS = ["Jenis", "Bank", "No Rek", "Atas Nama", "PIC", "No PIC", "Urutan"];

describe("PersembahanListScreen", () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW], meta: META });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists every column with the phone formatted", async () => {
    render(<PersembahanListScreen />);

    expect(await screen.findByText("Persepuluhan")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Persembahan" })).toBeTruthy();
    for (const label of LABELS) expect(screen.getByRole("columnheader", { name: label })).toBeTruthy();
    expect(screen.getByText("0812-3456-7890")).toBeTruthy();
    expect(screen.getByText("1234567890")).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/persembahans?page=1");
  });

  it("creates an item from the sheet", async () => {
    render(<PersembahanListScreen />);
    await screen.findByText("Persepuluhan");

    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah persembahan" });
    const fill = (label: string, value: string) =>
      fireEvent.change(within(dialog).getByLabelText(label), { target: { value } });
    fill("Jenis persembahan", "Misi");
    fill("Nama bank", "BCA");
    fill("Nomor rekening", "123-456 7890");
    fill("Atas nama", "GKI Kima");
    fill("PIC", "Budi");
    fill("No HP PIC", "0812 3456 7890");
    fill("Urutan", "1");
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(createPersembahan).toHaveBeenCalledWith({
        jenis: "Misi", bankName: "BCA", accountNumber: "123-456 7890", accountHolder: "GKI Kima",
        pic: "Budi", picPhone: "0812 3456 7890", sortOrder: 1,
      }),
    );
  });

  it("opens the saved row in the sheet", async () => {
    render(<PersembahanListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Ubah Persepuluhan" }));

    const dialog = await screen.findByRole("dialog", { name: "Ubah persembahan" });
    expect(within(dialog).getByLabelText("Jenis persembahan")).toHaveProperty("value", "Persepuluhan");
    expect(within(dialog).getByLabelText("No HP PIC")).toHaveProperty("value", "0812-3456-7890");
  });

  it("deletes only after confirming, then reloads", async () => {
    render(<PersembahanListScreen />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Persepuluhan" }));
    expect(deletePersembahan).not.toHaveBeenCalled();

    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(deletePersembahan).toHaveBeenCalledWith("1"));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("says when there is nothing yet", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [], meta: { ...META, total: 0 } });
    render(<PersembahanListScreen />);

    expect(await screen.findByText("Belum ada persembahan")).toBeTruthy();
  });

  it("offers a retry when the list cannot be loaded", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("Terjadi kesalahan pada server"));
    render(<PersembahanListScreen />);

    expect(await screen.findByRole("button", { name: "Coba lagi" })).toBeTruthy();
  });
});
