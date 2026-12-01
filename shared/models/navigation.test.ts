import { describe, expect, it } from "vitest";
import { loginPathFor, safeAdminPath } from "./navigation";

describe("safeAdminPath", () => {
  it.each(["/admin", "/admin/warta", "/admin/warta?page=2"])("keeps %s", (path) => {
    expect(safeAdminPath(path)).toBe(path);
  });

  it.each([
    null,
    "",
    "https://evil.com",
    "//evil.com/admin",
    "/\\evil.com",
    "/login",
    "/administrator",
    "/admin/../login",
    "javascript:alert(1)",
  ])("replaces %o with the home page", (path) => {
    expect(safeAdminPath(path)).toBe("/admin/renungan");
  });
});

describe("loginPathFor", () => {
  it("remembers where the visitor was going", () => {
    expect(loginPathFor("/admin/warta?page=2")).toBe("/login?next=%2Fadmin%2Fwarta%3Fpage%3D2");
  });
});
