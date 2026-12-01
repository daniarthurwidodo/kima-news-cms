// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { buildLoginPayload, useLogin } from "./useLogin";

const replace = vi.fn();
let search = "";
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));

describe("buildLoginPayload", () => {
  it("normalises the email and leaves the password alone", () => {
    expect(buildLoginPayload({ email: " ADMIN@kima.local ", password: " spasi " })).toEqual({
      email: "admin@kima.local",
      password: " spasi ",
    });
  });
});

describe("useLogin", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    search = "";
  });

  it.each([
    ["next=/admin/warta", "/admin/warta"],
    ["next=https://evil.com", "/admin/renungan"],
    ["", "/admin/renungan"],
  ])("with %o goes to %s", async (query, destination) => {
    search = query;
    vi.mocked(apiRequest).mockResolvedValue({ data: { email: "a@b.id" } });
    const { result } = renderHook(() => useLogin());
    await act(() => result.current.submit());
    expect(replace).toHaveBeenCalledWith(destination);
  });

  it("shows the server message and field errors", async () => {
    vi.mocked(apiRequest).mockImplementation(async () => {
      throw new ApiError({ status: 400, code: "VALIDATION_ERROR", message: "Data tidak valid", fields: { email: "Email tidak valid" } });
    });
    const { result } = renderHook(() => useLogin());
    await act(() => result.current.submit());

    expect(result.current.errorMessage).toBe("Data tidak valid");
    expect(result.current.fieldErrors).toEqual({ email: "Email tidak valid" });
    expect(result.current.isSubmitting).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });
});
