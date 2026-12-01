import { describe, expect, it } from "vitest";
import { monthSchema, renunganInputSchema } from "./renungan";

const VALID = {
  date: "2026-12-05",
  judul: " Kasih ",
  ayat: " Yohanes 3:16 ",
  isiAyat: "Karena begitu besar kasih Allah",
  deskripsi: "Isi renungan",
  imageUrl: null,
};
const issuePaths = (input: unknown) => renunganInputSchema.safeParse(input).error?.issues.map((issue) => issue.path[0]);

describe("renunganInputSchema", () => {
  it("trims the text fields", () => {
    expect(renunganInputSchema.parse(VALID)).toMatchObject({ judul: "Kasih", ayat: "Yohanes 3:16" });
  });

  it.each(["2026-02-30", "2026-13-01", "05-12-2026", "2026-12-5"])("rejects the date %s", (date) => {
    expect(issuePaths({ ...VALID, date })).toEqual(["date"]);
  });

  it.each([
    ["judul", "   "],
    ["judul", "a".repeat(201)],
    ["ayat", "a".repeat(101)],
    ["isiAyat", "a".repeat(2001)],
    ["deskripsi", ""],
    ["deskripsi", "a".repeat(10001)],
    ["imageUrl", "https://evil.com/x.jpg"],
  ])("rejects a bad %s", (field, value) => {
    expect(issuePaths({ ...VALID, [field]: value })).toEqual([field]);
  });
});

describe("monthSchema", () => {
  it("accepts YYYY-MM only", () => {
    expect(monthSchema.safeParse("2026-12").success).toBe(true);
    for (const month of ["2026-13", "2026-1", "2026-12-01", null]) expect(monthSchema.safeParse(month).success).toBe(false);
  });
});
