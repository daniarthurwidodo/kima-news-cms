import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { logger } from "@/shared/lib/logger";
import { config, proxy } from "./proxy";

vi.mock("@/shared/lib/logger", () => ({ logger: { warn: vi.fn() } }));

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost${path}`, { headers: cookie ? { cookie } : {} });

describe("proxy", () => {
  it("guards admin pages and admin APIs only", () => {
    expect(config.matcher).toEqual(["/admin/:path*", "/api/v1/admin/:path*"]);
  });

  it("sends a visitor without a session to the login page", () => {
    const response = proxy(request("/admin/renungan"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/login?next=%2Fadmin%2Frenungan");
  });

  it("answers an admin API without a session with 401", async () => {
    const response = proxy(request("/api/v1/admin/komsels"));
    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe("UNAUTHORIZED");
    expect(logger.warn).toHaveBeenCalledWith(
      { requestId: expect.any(String), method: "GET", path: "/api/v1/admin/komsels", status: 401 },
      "Request rejected",
    );
  });

  it("tags a rejected API request with a request id in the header and the log", () => {
    const rejected = new NextRequest("http://localhost/api/v1/admin/komsels", {
      headers: { "x-request-id": "req-401" },
    });
    const response = proxy(rejected);
    expect(response.headers.get("X-Request-Id")).toBe("req-401");
    expect(logger.warn).toHaveBeenCalledWith(expect.objectContaining({ requestId: "req-401" }), "Request rejected");
  });

  it("lets a request with the cookie through", () => {
    const response = proxy(request("/admin/renungan", "kima_session=anything"));
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
