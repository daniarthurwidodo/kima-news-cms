import { describe, expect, it } from "vitest";
import { containsPattern } from "./search";

describe("containsPattern", () => {
  it("wraps the text for a contains search", () => {
    expect(containsPattern("natal")).toBe("%natal%");
  });

  it.each([
    ["100%", "%100\\%%"],
    ["a_b", "%a\\_b%"],
    ["c:\\x", "%c:\\\\x%"],
    ["%' OR 1=1 --", "%\\%' OR 1=1 --%"],
  ])("treats %s as plain text", (search, pattern) => {
    expect(containsPattern(search)).toBe(pattern);
  });
});
