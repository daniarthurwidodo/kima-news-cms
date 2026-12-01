import { describe, expect, it } from "vitest";
import { persembahanInputSchema } from "./persembahan";

const INPUT = {
  jenis: " Persepuluhan ",
  pic: " Budi ",
  picPhone: "0812 3456 7890",
  accountNumber: "1234567890",
  bankName: " BCA ",
  accountHolder: " GKI Kima ",
  sortOrder: 1,
};

const fieldErrorsOf = (input: unknown) => {
  const result = persembahanInputSchema.safeParse(input);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
};

describe("persembahanInputSchema", () => {
  it("trims text and stores the phone as +62", () => {
    expect(persembahanInputSchema.parse(INPUT)).toEqual({
      jenis: "Persepuluhan", pic: "Budi", picPhone: "+6281234567890", accountNumber: "1234567890",
      bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 1,
    });
  });

  it("keeps only the digits of the account number (AC-2)", () => {
    expect(persembahanInputSchema.parse({ ...INPUT, accountNumber: "123-456 7890" }).accountNumber).toBe("1234567890");
  });

  it.each(["12345", "1".repeat(21), "12a4567", ""])("rejects the account number %s", (accountNumber) => {
    expect(fieldErrorsOf({ ...INPUT, accountNumber })).toHaveProperty("accountNumber");
  });

  it.each(["021123", "abc", ""])("rejects the PIC phone %s (AC-4)", (picPhone) => {
    expect(fieldErrorsOf({ ...INPUT, picPhone })).toEqual({ picPhone: "Nomor HP tidak valid" });
  });

  it("defaults the sort order to 0", () => {
    expect(persembahanInputSchema.parse({ ...INPUT, sortOrder: undefined }).sortOrder).toBe(0);
  });

  it.each([-1, 1000, 1.5, null, "2"])("rejects the sort order %s", (sortOrder) => {
    expect(fieldErrorsOf({ ...INPUT, sortOrder })).toHaveProperty("sortOrder");
  });

  it.each([
    ["jenis", "x".repeat(101)],
    ["pic", "   "],
    ["bankName", "x".repeat(51)],
    ["accountHolder", ""],
  ])("rejects %s = %j", (field, value) => {
    expect(fieldErrorsOf({ ...INPUT, [field]: value })).toHaveProperty(field);
  });
});
