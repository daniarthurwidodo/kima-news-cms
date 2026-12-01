// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/shared/data/apiClient";
import { usePagedList } from "./usePagedList";

vi.mock("@/shared/data/apiClient", () => ({ apiRequest: vi.fn() }));

const META = { page: 1, pageSize: 20, total: 41 };

describe("usePagedList", () => {
  afterEach(() => {
    cleanup();
    vi.mocked(apiRequest).mockReset();
  });

  it("loads the first page", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: ["a"], meta: META });
    const { result } = renderHook(() => usePagedList<string>("/api/v1/admin/things"));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.items).toEqual(["a"]);
    expect(result.current.meta).toEqual(META);
    expect(apiRequest).toHaveBeenCalledWith("/api/v1/admin/things?page=1");
  });

  it("resets to page 1 when the search changes", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [], meta: META });
    const { result } = renderHook(() => usePagedList<string>("/things"));
    act(() => result.current.setPage(3));
    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/things?page=3"));
    act(() => result.current.setSearch("natal"));
    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/things?page=1&q=natal"));
  });

  it("adds set filters to the query and skips empty ones", async () => {
    vi.mocked(apiRequest).mockResolvedValue({ data: [], meta: META });
    const { result, rerender } = renderHook(({ status }) => usePagedList<string>("/things", { status }), {
      initialProps: { status: "new" as string | undefined },
    });
    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/things?page=1&status=new"));
    act(() => result.current.setPage(2));
    rerender({ status: undefined });
    await waitFor(() => expect(apiRequest).toHaveBeenLastCalledWith("/things?page=2"));
  });

  it("exposes the error message and reloads on demand", async () => {
    vi.mocked(apiRequest).mockImplementation(async () => {
      throw new Error("Gagal");
    });
    const { result } = renderHook(() => usePagedList<string>("/things"));
    await waitFor(() => expect(result.current.errorMessage).toBe("Gagal"));
    vi.mocked(apiRequest).mockResolvedValue({ data: ["b"] });
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.items).toEqual(["b"]));
    expect(result.current.errorMessage).toBeNull();
  });
});
