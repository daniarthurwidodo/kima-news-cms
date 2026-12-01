import { describe, expect, it } from "vitest";
import { formatDateTime, todayInAppZone } from "./time";

describe("todayInAppZone", () => {
  it("uses the Jakarta date, not the UTC date", () => {
    expect(todayInAppZone(new Date("2026-12-01T18:00:00Z"))).toBe("2026-12-02");
    expect(todayInAppZone(new Date("2026-12-01T16:59:00Z"))).toBe("2026-12-01");
  });
});

describe("formatDateTime", () => {
  it("formats in Indonesian, Jakarta time", () => {
    expect(formatDateTime("2026-12-01T18:30:00Z")).toMatch(/^2 Des 2026.*01\.30/);
  });
});
