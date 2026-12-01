import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest, jsonRequest } from "./apiClient";

function stubFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the success body", async () => {
    stubFetch(Response.json({ data: [1], meta: { page: 1, pageSize: 20, total: 1 } }));
    await expect(apiRequest("/x")).resolves.toEqual({ data: [1], meta: { page: 1, pageSize: 20, total: 1 } });
  });

  it("returns null for 204", async () => {
    stubFetch(new Response(null, { status: 204 }));
    await expect(apiRequest("/x")).resolves.toBeNull();
  });

  it("throws ApiError with code, message and fields", async () => {
    stubFetch(Response.json({ error: { code: "CONFLICT", message: "Sudah ada", fields: { code: "x" } } }, { status: 409 }));
    const error = await apiRequest("/x").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: "CONFLICT", message: "Sudah ada", fields: { code: "x" } });
  });

  it("throws a generic ApiError when the body is not the envelope", async () => {
    stubFetch(new Response("<html>", { status: 502 }));
    await expect(apiRequest("/x")).rejects.toMatchObject({ status: 502, code: "INTERNAL_ERROR" });
  });

  it.each([
    ["/api/v1/admin/feature-flags", ["/login?next=%2Fadmin%2Ffeature-flags"]],
    ["/api/v1/auth/me", []],
  ])("on a 401 from %s redirects to %o", async (path, redirects) => {
    const assign = vi.fn();
    vi.stubGlobal("window", { location: { assign, pathname: "/admin/feature-flags" } });
    stubFetch(Response.json({ error: { code: "UNAUTHORIZED", message: "x" } }, { status: 401 }));

    await expect(apiRequest(path)).rejects.toMatchObject({ status: 401 });
    expect(assign.mock.calls.flat()).toEqual(redirects);
  });

  it("builds a JSON request", () => {
    expect(jsonRequest("POST", { a: 1 })).toEqual({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"a":1}',
    });
  });
});
