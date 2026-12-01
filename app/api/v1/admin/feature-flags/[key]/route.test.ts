import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { setFlag } from "@/features/featureFlags/services/featureFlagService";
import { NotFoundError, UnauthorizedError, ValidationError } from "@/shared/lib/errors";
import { PATCH } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ setFlag: vi.fn() }));

const patch = (body: string, key = "contacts") =>
  PATCH(new Request("http://test", { method: "PATCH", body }), { params: Promise.resolve({ key }) });
const failWith = (mock: ReturnType<typeof vi.fn>, error: Error) =>
  mock.mockImplementation(async () => {
    throw error;
  });

describe("PATCH /api/v1/admin/feature-flags/:key", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
  });

  it("passes the key, body and admin id to the service", async () => {
    const response = await patch('{"isEnabled":false}', "persembahan");
    expect(response.status).toBe(200);
    expect(setFlag).toHaveBeenCalledWith("persembahan", { isEnabled: false }, "7");
  });

  it("checks the session before anything else", async () => {
    failWith(vi.mocked(requireAdmin), new UnauthorizedError());
    expect((await patch("{bad")).status).toBe(401);
    expect(setFlag).not.toHaveBeenCalled();
  });

  it.each([
    [new ValidationError(), 400],
    [new NotFoundError(), 404],
  ])("maps %o to %i", async (error, status) => {
    failWith(vi.mocked(setFlag), error);
    expect((await patch("{}")).status).toBe(status);
  });

  it("returns 400 for malformed JSON", async () => {
    expect((await patch("{bad")).status).toBe(400);
  });
});
