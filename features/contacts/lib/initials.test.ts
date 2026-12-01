import { describe, expect, it } from "vitest";
import { initialsOf } from "./initials";

describe("initialsOf", () => {
  it.each([
    ["Pdt. Daniel Situmorang", "DS"],
    ["pdt. daniel situmorang", "DS"],
    ["Ibu Maria Ulfa Sari", "MU"],
    ["Bpk. Pnt. Andi Wijaya", "AW"],
    ["Ev. Yohanes", "Y"],
    ["Sdri. Ani", "A"],
    ["Sdr.  Budi   Santoso ", "BS"],
    ["Budi", "B"],
    ["Ibuk Rina", "IR"],
    ["Ibu", "?"],
    ["   ", "?"],
    ["", "?"],
    ["😀 Budi", "😀B"],
    ["Élodie Ñuñez", "ÉÑ"],
  ])("%j → %j", (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});
