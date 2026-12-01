// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/resources/data/resourceApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { buildResourcePayload, useResourceForm } from "./useResourceForm";

vi.mock("@/features/resources/data/resourceApiClient", () => ({
  createResource: vi.fn(),
  updateResource: vi.fn(),
  deleteResource: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const FIELDS = { judul: " Warta Natal ", tanggal: "2026-12-01", youtubeUrl: " https://youtu.be/abc123XYZ_- " };
const EXISTING = {
  id: "5", type: "warta" as const, ...FIELDS, thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
};

function renderForm(existing?: typeof EXISTING) {
  const onDone = vi.fn();
  const rendered = renderHook(() => useResourceForm({ type: "warta", existing, onDone }));
  return { ...rendered, onDone };
}

describe("buildResourcePayload", () => {
  it("adds the type and trims the text", () => {
    expect(buildResourcePayload("warta", FIELDS)).toEqual({
      type: "warta", judul: "Warta Natal", tanggal: "2026-12-01", youtubeUrl: "https://youtu.be/abc123XYZ_-",
    });
  });
});

describe("useResourceForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("starts empty for a new resource and filled for an existing one", () => {
    expect(renderForm().result.current.form.judul).toBe("");
    expect(renderForm().result.current.form.youtubeUrl).toBe("");
    expect(renderForm(EXISTING).result.current.form.judul).toBe(" Warta Natal ");
  });

  it("creates a resource with the screen's type and finishes", async () => {
    const { result, onDone } = renderForm();
    act(() => result.current.setField("judul", "Warta Baru"));
    act(() => result.current.setField("youtubeUrl", "https://youtu.be/abc123XYZ_-"));
    await act(() => result.current.save());

    expect(api.createResource).toHaveBeenCalledWith({
      type: "warta", judul: "Warta Baru", tanggal: expect.any(String), youtubeUrl: "https://youtu.be/abc123XYZ_-",
    });
    expect(toast.success).toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("updates an existing resource", async () => {
    const { result } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(api.updateResource).toHaveBeenCalledWith("5", expect.objectContaining({ judul: "Warta Natal" }));
    expect(api.createResource).not.toHaveBeenCalled();
  });

  it("keeps the form and shows the field error from a bad link", async () => {
    const fields = { youtubeUrl: "Link harus video YouTube" };
    vi.mocked(api.createResource).mockRejectedValue(new ApiError({ status: 400, code: "x", message: "x", fields }));
    const { result, onDone } = renderForm();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(result.current.isSaving).toBe(false);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps the form", async () => {
    vi.mocked(api.updateResource).mockRejectedValue(
      new ApiError({ status: 500, code: "x", message: "Terjadi kesalahan pada server" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("closes and reloads when the row is already gone", async () => {
    vi.mocked(api.updateResource).mockRejectedValue(
      new ApiError({ status: 404, code: "NOT_FOUND", message: "Data tidak ditemukan" }),
    );
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.save());

    expect(onDone).toHaveBeenCalledOnce();
  });

  it("deletes the existing resource", async () => {
    const { result, onDone } = renderForm(EXISTING);
    await act(() => result.current.remove());

    expect(api.deleteResource).toHaveBeenCalledWith("5");
    expect(onDone).toHaveBeenCalledOnce();
  });
});
