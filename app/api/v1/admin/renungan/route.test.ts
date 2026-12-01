import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import * as service from "@/features/renungan/services/renunganService";
import { UnauthorizedError } from "@/shared/lib/errors";
import { DELETE, PUT } from "./[id]/route";
import { GET, POST } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/renungan/services/renunganService", () => ({
  listMonth: vi.fn(),
  createRenungan: vi.fn(),
  updateRenungan: vi.fn(),
  deleteRenungan: vi.fn(),
}));

const request = (method: string, body?: string) =>
  new Request("http://test/api/v1/admin/renungan?month=2026-12", { method, body });
const context = { params: Promise.resolve({ id: "5" }) };

describe("admin renungan routes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it.each([
    ["GET", () => GET(request("GET"))],
    ["POST", () => POST(request("POST", "{}"))],
    ["PUT", () => PUT(request("PUT", "{}"), context)],
    ["DELETE", () => DELETE(request("DELETE"), context)],
  ])("%s needs a session", async (_method, call) => {
    vi.mocked(requireAdmin).mockImplementation(async () => {
      throw new UnauthorizedError();
    });
    expect((await call()).status).toBe(401);
    for (const spy of Object.values(service)) expect(spy).not.toHaveBeenCalled();
  });

  it("uses 200, 201 and 204", async () => {
    vi.mocked(service.listMonth).mockResolvedValue([]);
    expect((await GET(request("GET"))).status).toBe(200);
    expect(service.listMonth).toHaveBeenCalledWith("2026-12");
    expect((await POST(request("POST", '{"judul":"a"}'))).status).toBe(201);
    expect((await PUT(request("PUT", '{"judul":"b"}'), context)).status).toBe(200);
    expect(service.updateRenungan).toHaveBeenCalledWith("5", { judul: "b" });
    expect((await DELETE(request("DELETE"), context)).status).toBe(204);
    expect(service.deleteRenungan).toHaveBeenCalledWith("5");
  });
});
