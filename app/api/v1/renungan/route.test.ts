import { beforeEach, describe, expect, it, vi } from "vitest";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { getPublicByDate, getToday, listPublicDates } from "@/features/renungan/services/renunganService";
import { FeatureDisabledError, NotFoundError } from "@/shared/lib/errors";
import { GET as getDates } from "./dates/route";
import { GET as getByDate } from "./route";
import { GET as getTodayRoute } from "./today/route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/features/featureFlags/services/featureFlagService", () => ({ assertFeatureEnabled: vi.fn() }));
vi.mock("@/features/renungan/services/renunganService", () => ({
  getPublicByDate: vi.fn(),
  getToday: vi.fn(),
  listPublicDates: vi.fn(),
}));

const request = (query = "") => new Request(`http://test/api/v1/renungan${query}`);
const ROUTES = [
  ["today", () => getTodayRoute()],
  ["by date", () => getByDate(request("?date=2026-12-01"))],
  ["dates", () => getDates(request("?month=2026-12"))],
] as const;

describe("public renungan routes", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it.each(ROUTES)("%s answers 403 while the flag is off", async (_name, call) => {
    vi.mocked(assertFeatureEnabled).mockImplementation(async () => {
      throw new FeatureDisabledError();
    });
    const response = await call();

    expect(response.status).toBe(403);
    expect(assertFeatureEnabled).toHaveBeenCalledWith("renungan");
    expect(getToday).not.toHaveBeenCalled();
    expect(getPublicByDate).not.toHaveBeenCalled();
    expect(listPublicDates).not.toHaveBeenCalled();
  });

  it("passes the query to the service", async () => {
    vi.mocked(listPublicDates).mockResolvedValue(["2026-12-01"]);
    await getByDate(request("?date=2026-12-01"));
    const response = await getDates(request("?month=2026-12"));

    expect(getPublicByDate).toHaveBeenCalledWith("2026-12-01");
    expect(listPublicDates).toHaveBeenCalledWith("2026-12");
    expect(await response.json()).toEqual({ data: ["2026-12-01"] });
  });

  it("wraps today's renungan in the data envelope", async () => {
    const renungan = { id: "1", date: "2026-12-01" };
    vi.mocked(getToday).mockResolvedValue(renungan as Awaited<ReturnType<typeof getToday>>);

    expect(await (await getTodayRoute()).json()).toEqual({ data: renungan });
  });

  it("answers 404 when there is nothing", async () => {
    vi.mocked(getToday).mockImplementation(async () => {
      throw new NotFoundError();
    });
    expect((await getTodayRoute()).status).toBe(404);
  });
});
