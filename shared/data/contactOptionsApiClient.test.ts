import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./apiClient";
import { fetchContactOptions } from "./contactOptionsApiClient";

vi.mock("./apiClient", () => ({ apiRequest: vi.fn() }));

const OPTIONS = [{ id: "1", name: "Budi", role: "Gembala" }];

describe("fetchContactOptions", () => {
  beforeEach(() => vi.mocked(apiRequest).mockReset());

  it("gets the admin contact options", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: OPTIONS });

    await expect(fetchContactOptions()).resolves.toEqual(OPTIONS);
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/contacts/options");
  });

  it("fails loudly on an empty response", async () => {
    vi.mocked(apiRequest).mockResolvedValue(null);
    await expect(fetchContactOptions()).rejects.toThrow("Respons server kosong");
  });
});
