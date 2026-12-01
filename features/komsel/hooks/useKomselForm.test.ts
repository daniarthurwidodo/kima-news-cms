// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/komsel/data/komselApiClient";
import type { Komsel } from "@/features/komsel/models/komsel";
import { ApiError } from "@/shared/data/apiClient";
import { buildKomselPayload, useKomselForm } from "./useKomselForm";

vi.mock("@/features/komsel/data/komselApiClient", () => ({
  createKomsel: vi.fn(),
  updateKomsel: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FIELDS = { code: " ks-01 ", name: " Komsel Barat ", picContactId: "7", location: " Jakarta Barat " };
const EXISTING: Komsel = {
  id: "5", code: "KS-05", name: "Komsel Timur", location: "Jakarta Timur",
  picContactId: "9", pic: { name: "Sari", mobileNumber: "+6281234567890" },
};
const EMPTY = { code: "", name: "", picContactId: "", location: "" };

function renderForm(existing?: Komsel) {
  const onDone = vi.fn();
  const rendered = renderHook(() => useKomselForm({ existing, onDone }));
  return { ...rendered, onDone };
}

describe("buildKomselPayload", () => {
  it("trims every field, uppercases the code and sends the PIC contact id", () => {
    expect(buildKomselPayload(FIELDS)).toEqual({
      code: "KS-01", name: "Komsel Barat", picContactId: "7", location: "Jakarta Barat",
    });
  });

  it("keeps empty fields empty so the server can name them", () => {
    expect(buildKomselPayload({ ...EMPTY, name: "  " })).toEqual(EMPTY);
  });
});

describe("useKomselForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts empty for a new komsel and filled for an existing one", () => {
    expect(renderForm().result.current.form).toEqual(EMPTY);
    expect(renderForm(EXISTING).result.current.form).toEqual({
      code: "KS-05", name: "Komsel Timur", picContactId: "9", location: "Jakarta Timur",
    });
  });

  it("leaves the PIC empty when the komsel's contact was deleted, so it must be picked again", () => {
    const orphaned = { ...EXISTING, picContactId: null, pic: null };

    expect(renderForm(orphaned).result.current.form.picContactId).toBe("");
  });

  it("creates a komsel and finishes", async () => {
    const { result, onDone } = renderForm();
    for (const [field, value] of Object.entries(FIELDS)) {
      act(() => result.current.setField(field as keyof typeof FIELDS, value));
    }
    await act(() => result.current.save());

    expect(api.createKomsel).toHaveBeenCalledWith({
      code: "KS-01", name: "Komsel Barat", picContactId: "7", location: "Jakarta Barat",
    });
    expect(toast.success).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("updates an existing komsel", async () => {
    const { result } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(api.updateKomsel).toHaveBeenCalledWith("5", {
      code: "KS-05", name: "Komsel Timur", picContactId: "9", location: "Jakarta Timur",
    });
    expect(api.createKomsel).not.toHaveBeenCalled();
  });

  it("shows a taken code under the code field and keeps the form (AC-3)", async () => {
    const fields = { code: "Kode sudah dipakai" };
    vi.mocked(api.createKomsel).mockRejectedValue(
      new ApiError({ status: 409, code: "CONFLICT", message: "Kode sudah dipakai", fields }),
    );
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(result.current.isSaving).toBe(false);
    expect(toast.error).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("shows a missing name under its field (AC-5)", async () => {
    const fields = { name: "Wajib diisi" };
    vi.mocked(api.createKomsel).mockRejectedValue(
      new ApiError({ status: 400, code: "VALIDATION_ERROR", message: "Data tidak valid", fields }),
    );
    const { result } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
  });

  it("shows a missing or deleted PIC contact under the PIC field (AC-10)", async () => {
    const fields = { picContactId: "Kontak tidak ditemukan" };
    vi.mocked(api.createKomsel).mockRejectedValue(
      new ApiError({ status: 400, code: "VALIDATION_ERROR", message: "Data tidak valid", fields }),
    );
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(toast.error).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps the form", async () => {
    vi.mocked(api.updateKomsel).mockRejectedValue(
      new ApiError({ status: 500, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("closes and reloads when the row is already gone", async () => {
    vi.mocked(api.updateKomsel).mockRejectedValue(
      new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Data tidak ditemukan");
    expect(onDone).toHaveBeenCalledOnce();
  });
});
