// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/renungan/data/renunganApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { buildRenunganPayload, useRenunganForm } from "./useRenunganForm";

vi.mock("@/features/renungan/data/renunganApiClient", () => ({
  createRenungan: vi.fn(),
  updateRenungan: vi.fn(),
  deleteRenungan: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const DATE = "2026-12-05";
const FIELDS = { judul: " Kasih ", ayat: " Yohanes 3:16 ", isiAyat: " Isi ", deskripsi: " Teks ", imageUrl: null };
const EXISTING = { id: "5", date: DATE, ...FIELDS };

function renderForm(existing?: typeof EXISTING) {
  const onDone = vi.fn();
  const rendered = renderHook(() => useRenunganForm({ date: DATE, existing, onDone }));
  return { ...rendered, onDone };
}
const failWith = (mock: unknown, error: Error) =>
  vi.mocked(mock as () => Promise<void>).mockImplementation(async () => {
    throw error;
  });

describe("buildRenunganPayload", () => {
  it("adds the date and trims every text", () => {
    expect(buildRenunganPayload(DATE, FIELDS)).toEqual({
      date: DATE, judul: "Kasih", ayat: "Yohanes 3:16", isiAyat: "Isi", deskripsi: "Teks", imageUrl: null,
    });
  });
});

describe("useRenunganForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts empty for a new day and filled for an existing one", () => {
    expect(renderForm().result.current.form.judul).toBe("");
    expect(renderForm(EXISTING).result.current.form.judul).toBe(" Kasih ");
  });

  it("creates a new renungan and finishes", async () => {
    const { result, onDone } = renderForm();
    act(() => result.current.setField("judul", "Baru"));
    await act(() => result.current.save());

    expect(api.createRenungan).toHaveBeenCalledWith(expect.objectContaining({ date: DATE, judul: "Baru" }));
    expect(api.updateRenungan).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("updates an existing renungan", async () => {
    const { result } = renderForm(EXISTING);
    await act(() => result.current.save());
    expect(api.updateRenungan).toHaveBeenCalledWith("5", expect.objectContaining({ judul: "Kasih" }));
  });

  it.each([
    [409, { date: "Tanggal ini sudah memiliki renungan" }],
    [400, { judul: "Wajib diisi" }],
  ])("keeps the form and shows field errors on %i", async (status, fields) => {
    failWith(api.createRenungan, new ApiError({ status, code: "x", message: "x", fields }));
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(result.current.isSaving).toBe(false);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps the form", async () => {
    failWith(api.createRenungan, new ApiError({ status: 500, code: "x", message: "Terjadi kesalahan pada server" }));
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("closes and reloads when the row is already gone", async () => {
    failWith(api.updateRenungan, new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }));
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Data tidak ditemukan");
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("deletes the existing renungan", async () => {
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.remove());

    expect(api.deleteRenungan).toHaveBeenCalledWith("5");
    expect(onDone).toHaveBeenCalledOnce();
  });
});
