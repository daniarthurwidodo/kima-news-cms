// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { AdminSessionGate } from "./AdminSessionGate";

const router = { replace: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => "/admin/warta" }));
vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));

const failWith = (error: Error) =>
  vi.mocked(apiRequest).mockImplementation(async () => {
    throw error;
  });

describe("AdminSessionGate", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows a loading state, never the content, before the session is known", () => {
    vi.mocked(apiRequest).mockReturnValue(new Promise(() => {}));
    render(<AdminSessionGate>rahasia</AdminSessionGate>);
    expect(screen.getByLabelText("Memuat")).toBeTruthy();
    expect(screen.queryByText("rahasia")).toBeNull();
  });

  it("shows the page for a signed in admin", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: { email: "a@b.id" } });
    render(<AdminSessionGate>rahasia</AdminSessionGate>);
    await waitFor(() => expect(screen.getByText("rahasia")).toBeTruthy());
  });

  it("redirects to the login page on 401", async () => {
    failWith(new ApiError({ status: 401, code: "UNAUTHORIZED", message: "x" }));
    render(<AdminSessionGate>rahasia</AdminSessionGate>);
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login?next=%2Fadmin%2Fwarta"));
    expect(screen.queryByText("rahasia")).toBeNull();
  });

  it("offers a retry when the check itself fails", async () => {
    failWith(new ApiError({ status: 500, code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada server" }));
    render(<AdminSessionGate>rahasia</AdminSessionGate>);
    await waitFor(() => expect(screen.getByRole("button", { name: "Coba lagi" })).toBeTruthy());
    expect(router.replace).not.toHaveBeenCalled();
  });
});
