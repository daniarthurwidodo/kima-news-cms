// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/persembahan/data/persembahanApiClient";
import type { Persembahan } from "@/features/persembahan/models/persembahan";
import { ApiError } from "@/shared/data/apiClient";
import { buildPersembahanPayload, usePersembahanForm } from "./usePersembahanForm";

vi.mock("@/features/persembahan/data/persembahanApiClient", () => ({
  createPersembahan: vi.fn(),
  updatePersembahan: vi.fn(),
  deletePersembahan: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FORM = {
  jenis: " Persepuluhan ", picContactId: "7", accountNumber: " 123-456 7890 ",
  bankName: " BCA ", accountHolder: " GKI Kima ", sortOrder: " 2 ",
};
const EXISTING: Persembahan = {
  id: "5", jenis: "Misi", picContactId: "7", pic: { name: "Sari", mobileNumber: "+6281234567890" },
  accountNumber: "1234567890", bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 3,
};

function renderForm(existing?: Persembahan) {
  const onDone = vi.fn();
  const rendered = renderHook(() => usePersembahanForm({ existing, onDone }));
  return { ...rendered, onDone };
}

describe("buildPersembahanPayload", () => {
  it("trims the text, carries the PIC contact id and turns the sort order into a number", () => {
    expect(buildPersembahanPayload(FORM)).toEqual({
      jenis: "Persepuluhan", picContactId: "7", accountNumber: "123-456 7890",
      bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 2,
    });
  });

  it("uses the default sort order when it is left empty", () => {
    expect(buildPersembahanPayload({ ...FORM, sortOrder: "  " }).sortOrder).toBe(0);
  });

  it.each(["abc", "1e"])("leaves a non-numeric sort order %s for the server to reject", (sortOrder) => {
    expect(buildPersembahanPayload({ ...FORM, sortOrder }).sortOrder).toBeNaN();
  });
});

describe("usePersembahanForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts empty for a new item and filled for an existing one", () => {
    expect(renderForm().result.current.form).toEqual({
      jenis: "", picContactId: "", accountNumber: "", bankName: "", accountHolder: "", sortOrder: "0",
    });
    expect(renderForm(EXISTING).result.current.form).toMatchObject({ jenis: "Misi", picContactId: "7", sortOrder: "3" });
  });

  it("leaves the PIC empty when its contact was deleted, so the admin must pick again", () => {
    const orphan = { ...EXISTING, picContactId: null, pic: null };
    expect(renderForm(orphan).result.current.form.picContactId).toBe("");
  });

  it("creates an item and finishes", async () => {
    const { result, onDone } = renderForm();
    act(() => result.current.setField("jenis", "Misi"));
    act(() => result.current.setField("picContactId", "7"));
    await act(() => result.current.save());

    expect(api.createPersembahan).toHaveBeenCalledWith(expect.objectContaining({ jenis: "Misi", picContactId: "7", sortOrder: 0 }));
    expect(toast.success).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("updates an existing item", async () => {
    const { result } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(api.updatePersembahan).toHaveBeenCalledWith("5", expect.objectContaining({ jenis: "Misi", sortOrder: 3 }));
    expect(api.createPersembahan).not.toHaveBeenCalled();
  });

  it("keeps the form and shows the field error from a missing PIC contact (AC-10)", async () => {
    const fields = { picContactId: "Kontak tidak ditemukan" };
    vi.mocked(api.createPersembahan).mockRejectedValue(new ApiError({ status: 400, code: "x", message: "x", fields }));
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(result.current.isSaving).toBe(false);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps the form", async () => {
    vi.mocked(api.updatePersembahan).mockRejectedValue(
      new ApiError({ status: 500, code: "x", message: "Terjadi kesalahan pada server" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("closes and reloads when the item is already gone", async () => {
    vi.mocked(api.updatePersembahan).mockRejectedValue(
      new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Data tidak ditemukan");
    expect(onDone).toHaveBeenCalledOnce();
  });
});
