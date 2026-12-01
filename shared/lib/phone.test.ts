import { describe, expect, it } from "vitest";
import { formatPhone, phoneSchema } from "./phone";

describe("phoneSchema", () => {
  it.each(["081234567890", "6281234567890", "+62 812-3456-7890", " 0812 3456 7890 "])("normalises %s", (input) => {
    expect(phoneSchema.parse(input)).toBe("+6281234567890");
  });

  it.each(["021123456", "abc", "0812", "08123456789012345", "+1 812 345 6789", ""])("rejects %s", (input) => {
    expect(phoneSchema.safeParse(input).success).toBe(false);
  });
});

describe("formatPhone", () => {
  it("shows the local format in groups of four", () => {
    expect(formatPhone("+6281234567890")).toBe("0812-3456-7890");
  });
});
