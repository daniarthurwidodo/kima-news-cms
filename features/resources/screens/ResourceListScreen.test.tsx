// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createResource, deleteResource } from "@/features/resources/data/resourceApiClient";
import { apiRequest } from "@/shared/data/apiClient";
import { ResourceListScreen } from "./ResourceListScreen";

vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));
vi.mock("@/features/resources/data/resourceApiClient", () => ({
  RESOURCES_ENDPOINT: "/api/v1/admin/resources",
  createResource: vi.fn(),
  updateResource: vi.fn(),
  deleteResource: vi.fn(),
}));

const ROW = {
  id: "1", type: "warta", judul: "Warta Natal", tanggal: "2026-12-01",
  youtubeUrl: "https://youtu.be/abc123XYZ_-", thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};
const META = { page: 1, pageSize: 20, total: 1 };

describe("ResourceListScreen", () => {
  beforeEach(() => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [ROW], meta: META });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("lists only its own type with the date and a YouTube link", async () => {
    render(<ResourceListScreen type="warta" />);

    expect(await screen.findByText("Warta Natal")).toBeTruthy();
    expect(screen.getByText("1 Des 2026")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Warta" })).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/resources?page=1&type=warta");

    const link = screen.getByRole("link", { name: "Tonton" });
    expect(link.getAttribute("href")).toBe(ROW.youtubeUrl);
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("renders the same screen for kotbah (AC-9)", async () => {
    render(<ResourceListScreen type="kotbah" />);

    expect(await screen.findByRole("heading", { name: "Kotbah" })).toBeTruthy();
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/resources?page=1&type=kotbah");
  });

  it("searches by title", async () => {
    render(<ResourceListScreen type="warta" />);
    await screen.findByText("Warta Natal");

    fireEvent.change(screen.getByLabelText("Cari"), { target: { value: "natal" } });

    await waitFor(() =>
      expect(apiRequest).toHaveBeenLastCalledWith("/api/v1/admin/resources?page=1&q=natal&type=warta"),
    );
  });

  it("creates a resource from the sheet", async () => {
    render(<ResourceListScreen type="warta" />);
    await screen.findByText("Warta Natal");

    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
    const dialog = await screen.findByRole("dialog", { name: "Tambah konten" });
    expect(within(dialog).getByLabelText("Judul")).toHaveProperty("value", "");

    fireEvent.change(within(dialog).getByLabelText("Judul"), { target: { value: "Warta Baru" } });
    fireEvent.change(within(dialog).getByLabelText("Tanggal"), { target: { value: "2026-12-02" } });
    fireEvent.change(within(dialog).getByLabelText("Link YouTube"), { target: { value: "https://youtu.be/abc123XYZ_-" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(createResource).toHaveBeenCalledWith({
        type: "warta", judul: "Warta Baru", tanggal: "2026-12-02", youtubeUrl: "https://youtu.be/abc123XYZ_-",
      }),
    );
  });

  it("opens the saved row in the sheet with a thumbnail preview", async () => {
    render(<ResourceListScreen type="warta" />);
    await screen.findByText("Warta Natal");

    fireEvent.click(screen.getByRole("button", { name: "Ubah Warta Natal" }));

    expect(await screen.findByRole("dialog", { name: "Ubah konten" })).toBeTruthy();
    expect(screen.getByLabelText("Judul")).toHaveProperty("value", "Warta Natal");
    expect(screen.getByAltText("Pratinjau thumbnail").getAttribute("src")).toBe(ROW.thumbnailUrl);
  });

  it("deletes only after confirming, then reloads", async () => {
    render(<ResourceListScreen type="warta" />);
    fireEvent.click(await screen.findByRole("button", { name: "Hapus Warta Natal" }));
    expect(deleteResource).not.toHaveBeenCalled();

    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Hapus" }));

    await waitFor(() => expect(deleteResource).toHaveBeenCalledWith("1"));
    await waitFor(() => expect(apiRequest).toHaveBeenCalledTimes(2));
  });

  it("offers a retry when the list cannot be loaded", async () => {
    vi.mocked(apiRequest).mockRejectedValue(new Error("Terjadi kesalahan pada server"));
    render(<ResourceListScreen type="warta" />);

    expect(await screen.findByRole("button", { name: "Coba lagi" })).toBeTruthy();
  });
});
