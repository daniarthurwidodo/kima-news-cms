import { describe, expect, it } from "vitest";
import { persembahanInputSchema } from "./persembahan";

const INPUT = {
  jenis: " Persepuluhan ",
  picContactId: "7",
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
  it("trims text and keeps the PIC contact id", () => {
    expect(persembahanInputSchema.parse(INPUT)).toEqual({
      jenis: "Persepuluhan", picContactId: "7", accountNumber: "1234567890",
      bankName: "BCA", accountHolder: "GKI Kima", sortOrder: 1,
    });
  });

  it("keeps only the digits of the account number (AC-2)", () => {
    expect(persembahanInputSchema.parse({ ...INPUT, accountNumber: "123-456 7890" }).accountNumber).toBe("1234567890");
  });

  it.each(["12345", "1".repeat(21), "12a4567", ""])("rejects the account number %s", (accountNumber) => {
    expect(fieldErrorsOf({ ...INPUT, accountNumber })).toHaveProperty("accountNumber");
  });

  it("asks for a PIC when none is picked", () => {
    expect(fieldErrorsOf({ ...INPUT, picContactId: "" })).toEqual({ picContactId: "Pilih PIC" });
  });

  it.each([undefined, null, 7, "abc", "0", "-1", "1".repeat(19)])("rejects the PIC contact id %j (AC-10)", (picContactId) => {
    expect(fieldErrorsOf({ ...INPUT, picContactId })).toEqual({ picContactId: "Kontak tidak ditemukan" });
  });

  it("no longer takes a typed PIC name or phone", () => {
    expect(persembahanInputSchema.parse({ ...INPUT, pic: "Budi", picPhone: "0812" })).not.toHaveProperty("pic");
  });

  it("defaults the sort order to 0", () => {
    expect(persembahanInputSchema.parse({ ...INPUT, sortOrder: undefined }).sortOrder).toBe(0);
  });

  it.each([-1, 1000, 1.5, null, "2"])("rejects the sort order %s", (sortOrder) => {
    expect(fieldErrorsOf({ ...INPUT, sortOrder })).toHaveProperty("sortOrder");
  });

  it.each([
    ["jenis", "x".repeat(101)],
    ["bankName", "x".repeat(51)],
    ["accountHolder", ""],
  ])("rejects %s = %j", (field, value) => {
    expect(fieldErrorsOf({ ...INPUT, [field]: value })).toHaveProperty(field);
  });
});
