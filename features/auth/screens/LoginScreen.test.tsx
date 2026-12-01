// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "@/shared/data/apiClient";
import { LoginScreen } from "./LoginScreen";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/shared/data/apiClient", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/shared/data/apiClient")>()),
  apiRequest: vi.fn(),
}));

describe("LoginScreen", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("submits the typed credentials and shows the failure message", async () => {
    vi.mocked(apiRequest).mockImplementation(async () => {
      throw new ApiError({ status: 401, code: "UNAUTHORIZED", message: "Email atau password salah" });
    });
    render(<LoginScreen />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " A@B.id " } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "rahasia-123" } });
    fireEvent.click(screen.getByRole("button", { name: "Masuk" }));

    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Email atau password salah"));
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/auth/login", expect.objectContaining({
      body: '{"email":"a@b.id","password":"rahasia-123"}',
    }));
  });
});
