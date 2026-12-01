// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { SidebarProvider } from "@/shared/components/ui/sidebar";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import { apiRequest } from "@/shared/data/apiClient";
import { LogoutFooter } from "./LogoutFooter";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/shared/data/apiClient", () => ({ apiRequest: vi.fn() }));

describe("LogoutFooter", () => {
  beforeAll(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  });
  afterEach(cleanup);

  it("logs out and goes to the login page", async () => {
    vi.mocked(apiRequest).mockResolvedValue(null);
    render(
      <TooltipProvider>
        <SidebarProvider>
          <LogoutFooter />
        </SidebarProvider>
      </TooltipProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/auth/logout", { method: "POST" });
  });
});
