// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/features/churchProfile/data/churchProfileApiClient";
import { ApiError } from "@/shared/data/apiClient";
import { buildChurchProfilePayload, useChurchProfileForm } from "./useChurchProfileForm";

vi.mock("@/features/churchProfile/data/churchProfileApiClient", () => ({
  fetchChurchProfile: vi.fn(),
  saveChurchProfile: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const EMPTY_FORM = {
  name: "", logoUrl: null, address: "", mapsUrl: "", youtubeUrl: "", instagramUrl: "",
  facebookUrl: "", websiteUrl: "", whatsappNumber: "",
};
const PROFILE = {
  name: "Kima", logoUrl: "/uploads/logo.png", address: "Jl. Damai 1", mapsUrl: null, youtubeUrl: null,
  instagramUrl: "https://instagram.com/kima", facebookUrl: "https://facebook.com/kima", websiteUrl: null,
  whatsappNumber: "+6281234567890", updatedAt: "2026-12-01T01:00:00.000Z",
};

async function renderLoaded() {
  const rendered = renderHook(() => useChurchProfileForm());
  await waitFor(() => expect(rendered.result.current.isLoading).toBe(false));
  return rendered;
}

describe("buildChurchProfilePayload", () => {
  it("trims every text field and sends empty ones as null (AC-3)", () => {
    expect(buildChurchProfilePayload({
      ...EMPTY_FORM, name: " Kima ", address: "  ", facebookUrl: "", websiteUrl: " https://kima.or.id ",
      whatsappNumber: " 0812-3456-7890 ",
    })).toEqual({
      name: "Kima", logoUrl: null, address: null, mapsUrl: null, youtubeUrl: null, instagramUrl: null,
      facebookUrl: null, websiteUrl: "https://kima.or.id", whatsappNumber: "0812-3456-7890",
    });
  });

  it("keeps an empty name as \"\" so the server answers with fields.name (AC-6)", () => {
    expect(buildChurchProfilePayload({ ...EMPTY_FORM, name: "  " }).name).toBe("");
  });

  it("keeps the uploaded logo", () => {
    expect(buildChurchProfilePayload({ ...EMPTY_FORM, logoUrl: "/uploads/logo.png" }).logoUrl).toBe("/uploads/logo.png");
  });
});

describe("useChurchProfileForm", () => {
  beforeEach(() => {
    vi.mocked(api.fetchChurchProfile).mockResolvedValue(PROFILE);
    vi.mocked(api.saveChurchProfile).mockResolvedValue({ ...PROFILE, facebookUrl: null });
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("fills the form from the saved profile, null as empty text", async () => {
    const { result } = await renderLoaded();

    expect(result.current.form).toMatchObject({ name: "Kima", logoUrl: "/uploads/logo.png", mapsUrl: "" });
    expect(result.current.updatedAt).toBe(PROFILE.updatedAt);
  });

  it("saves a cleared link as null and shows the saved values (AC-3)", async () => {
    const { result } = await renderLoaded();
    act(() => result.current.setField("facebookUrl", ""));
    await act(() => result.current.save());

    expect(api.saveChurchProfile).toHaveBeenCalledWith(expect.objectContaining({ facebookUrl: null }));
    expect(toast.success).toHaveBeenCalledWith("Profil gereja disimpan");
    expect(result.current.form.facebookUrl).toBe("");
    expect(result.current.isSaving).toBe(false);
  });

  it("shows the server's field errors without a toast (AC-4)", async () => {
    const fields = { youtubeUrl: "Link harus https YouTube" };
    vi.mocked(api.saveChurchProfile).mockRejectedValue(new ApiError({ status: 400, code: "x", message: "x", fields }));
    const { result } = await renderLoaded();
    await act(() => result.current.save());

    expect(result.current.fieldErrors).toEqual(fields);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("toasts other failures and keeps what was typed", async () => {
    vi.mocked(api.saveChurchProfile).mockRejectedValue(
      new ApiError({ status: 500, code: "x", message: "Terjadi kesalahan pada server" }),
    );
    const { result } = await renderLoaded();
    act(() => result.current.setField("name", "Kima Baru"));
    await act(() => result.current.save());

    expect(toast.error).toHaveBeenCalledWith("Terjadi kesalahan pada server");
    expect(result.current.form.name).toBe("Kima Baru");
  });

  it("exposes a load error and retries", async () => {
    vi.mocked(api.fetchChurchProfile).mockRejectedValueOnce(new Error("Terjadi kesalahan pada server"));
    const { result } = renderHook(() => useChurchProfileForm());
    await waitFor(() => expect(result.current.loadErrorMessage).toBe("Terjadi kesalahan pada server"));

    act(() => result.current.reload());
    await waitFor(() => expect(result.current.form.name).toBe("Kima"));
    expect(result.current.loadErrorMessage).toBeNull();
  });
});
