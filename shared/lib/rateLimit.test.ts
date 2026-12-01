import { describe, expect, it } from "vitest";
import { secondsUntilWindowFrees } from "./rateLimit";

const NOW = new Date("2026-12-01T10:00:00Z");

describe("secondsUntilWindowFrees", () => {
  it("counts the seconds until the oldest entry leaves the window", () => {
    expect(secondsUntilWindowFrees(new Date("2026-12-01T09:30:00Z"), 60, NOW)).toBe(1800);
  });

  it("never answers less than one second", () => {
    expect(secondsUntilWindowFrees(new Date("2026-12-01T08:00:00Z"), 60, NOW)).toBe(1);
  });
});
