import { beforeEach, describe, expect, it, vi } from "vitest";
import { requireAdmin } from "@/features/auth/lib/session";
import { listContactOptions } from "@/features/contacts/services/contactService";
import { UnauthorizedError } from "@/shared/lib/errors";
import { GET } from "./route";

vi.mock("@/features/auth/lib/session", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/contacts/services/contactService", () => ({ listContactOptions: vi.fn() }));

const OPTIONS = [
  { id: "2", name: "Ani", role: "PIC" },
  { id: "1", name: "Budi", role: "Gembala" },
];
const list = () => GET(new Request("http://test/api/v1/admin/contacts/options"));

describe("/api/v1/admin/contacts/options", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(requireAdmin).mockResolvedValue({ id: "7", email: "a@b.id" });
    vi.mocked(listContactOptions).mockResolvedValue(OPTIONS);
  });

  it("GET answers every option without pagination meta (AC-9)", async () => {
    const response = await list();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: OPTIONS });
  });

  it("GET answers an empty list", async () => {
    vi.mocked(listContactOptions).mockResolvedValue([]);
    expect(await (await list()).json()).toEqual({ data: [] });
  });

  it("answers 401 before touching the service (AC-10)", async () => {
    vi.mocked(requireAdmin).mockRejectedValue(new UnauthorizedError());

    const response = await list();

    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe("UNAUTHORIZED");
    expect(listContactOptions).not.toHaveBeenCalled();
  });
});
