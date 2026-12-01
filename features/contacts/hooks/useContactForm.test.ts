// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/contacts/data/contactApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { ValidationError } from "@/shared/lib/errors";
import { buildContactPayload, useContactForm } from "./useContactForm";

vi.mock("@/features/contacts/data/contactApiClient", () => ({
  createContact: vi.fn(),
  updateContact: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FIELDS = {
  name: " Budi ", role: " Gembala ", mobileNumber: " 0812-3456-7890 ", sortOrder: " 2 ", isListed: true,
  photoUrl: "/uploads/a.png",
};
const EXISTING = {
  id: "5", name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 2, isListed: false,
  photoUrl: "/uploads/b.png",
};

function renderForm(existing?: typeof EXISTING) {
  const onDone = vi.fn();
  const rendered = renderHook(() => useContactForm({ existing, onDone }));
  return { ...rendered, onDone };
}

describe("buildContactPayload", () => {
  it("trims the text and turns the sort order into a number", () => {
    expect(buildContactPayload(FIELDS)).toEqual({
      name: "Budi", role: "Gembala", mobileNumber: "0812-3456-7890", sortOrder: 2, isListed: true,
      photoUrl: "/uploads/a.png",
    });
  });

  it("sends a removed photo as null (AC-14)", () => {
    expect(buildContactPayload({ ...FIELDS, photoUrl: null }).photoUrl).toBeNull();
  });

  it("carries a hidden contact as isListed false", () => {
    expect(buildContactPayload({ ...FIELDS, isListed: false }).isListed).toBe(false);
  });

  it("uses 0 for a blank sort order", () => {
    expect(buildContactPayload({ ...FIELDS, sortOrder: "  " }).sortOrder).toBe(0);
    expect(buildContactPayload({ ...FIELDS, sortOrder: "0" }).sortOrder).toBe(0);
  });

  it("leaves range checks to the server", () => {
    expect(buildContactPayload({ ...FIELDS, sortOrder: "-1" }).sortOrder).toBe(-1);
  });

  it.each(["abc", "1e999", "NaN"])("rejects the sort order %j with a field error", (sortOrder) => {
    const build = () => buildContactPayload({ ...FIELDS, sortOrder });
    expect(build).toThrow(ValidationError);
    try {
      build();
    } catch (error) {
      expect(Object.keys((error as ValidationError).fields ?? {})).toEqual(["sortOrder"]);
    }
  });
});

describe("useContactForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts empty for a new contact and filled for an existing one", () => {
    expect(renderForm().result.current.form).toEqual({
      name: "", role: "", mobileNumber: "", sortOrder: "0", isListed: true, photoUrl: null,
    });
    expect(renderForm(EXISTING).result.current.form).toEqual({
      name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: "2", isListed: false,
      photoUrl: "/uploads/b.png",
    });
  });

  it("creates a contact and finishes", async () => {
    const { result, onDone } = renderForm();
    act(() => result.current.setField("name", "Ani"));
    act(() => result.current.setField("role", "Sekretariat"));
    act(() => result.current.setField("mobileNumber", "081234567890"));
    act(() => result.current.setField("isListed", false));
    await act(() => result.current.save());

    expect(api.createContact).toHaveBeenCalledWith({
      name: "Ani", role: "Sekretariat", mobileNumber: "081234567890", sortOrder: 0, isListed: false, photoUrl: null,
    });
    expect(toast.success).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("updates an existing contact and can remove its photo (AC-14)", async () => {
    const { result } = renderForm(EXISTING);
    act(() => result.current.setField("photoUrl", null));
    await act(() => result.current.save());

    expect(api.updateContact).toHaveBeenCalledWith("5", {
      name: "Budi", role: "Gembala", mobileNumber: "+6281234567890", sortOrder: 2, isListed: false, photoUrl: null,
    });
    expect(api.createContact).not.toHaveBeenCalled();
  });

  it("shows a non-numeric sort order under its field without calling the API", async () => {
    const { result, onDone } = renderForm();
    act(() => result.current.setField("sortOrder", "abc"));
    await act(() => result.current.save());

    expect(Object.keys(result.current.fieldErrors)).toEqual(["sortOrder"]);
    expect(api.createContact).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("keeps the form and shows the server's field error (AC-3)", async () => {
    const fields = { mobileNumber: "Nomor HP tidak valid" };
    vi.mocked(api.createContact).mockRejectedValue(new ApiError({ status: 400, code: "x", message: "x", fields }));
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(result.current.isSaving).toBe(false);
    expect(toast.error).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps the form", async () => {
    vi.mocked(api.updateContact).mockRejectedValue(
      new ApiError({ status: 500, code: "x", message: "Terjadi kesalahan pada server" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("closes and reloads when the row is already gone", async () => {
    vi.mocked(api.updateContact).mockRejectedValue(
      new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Data tidak ditemukan");
    expect(onDone).toHaveBeenCalledOnce();
  });
});
