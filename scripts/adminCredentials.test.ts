import { describe, expect, it } from "vitest";
import { resolveAdminCredentials } from "./adminCredentials";

const LOCAL = {
  DATABASE_URL: "postgresql://kima:kima@localhost:5432/kima_news",
  ADMIN_EMAIL: "admin@kima.local",
  ADMIN_PASSWORD: "rahasia-123",
};

describe("resolveAdminCredentials", () => {
  it("takes the local admin from the environment", () => {
    expect(resolveAdminCredentials([], LOCAL)).toEqual({ email: "admin@kima.local", password: "rahasia-123" });
  });

  it("prefers --email and leaves the password to the prompt", () => {
    expect(resolveAdminCredentials(["--email", "other@kima.id"], LOCAL)).toEqual({ email: "other@kima.id" });
  });

  it.each([
    "postgresql://u:p@ep-x.aws.example.com/db",
    "postgresql://localhost:p@db.example.com/db",
    "not a url",
    undefined,
  ])("never uses the environment password against %s", (DATABASE_URL) => {
    expect(() => resolveAdminCredentials([], { ...LOCAL, DATABASE_URL })).toThrow("local database");
  });

  it.each(["127.0.0.1", "[::1]"])("accepts the local host %s", (host) => {
    const DATABASE_URL = `postgresql://kima:kima@${host}:5432/kima_news`;
    expect(resolveAdminCredentials([], { ...LOCAL, DATABASE_URL }).email).toBe("admin@kima.local");
  });

  it.each([{ ADMIN_EMAIL: undefined }, { ADMIN_PASSWORD: "" }])("explains what is missing for %o", (missing) => {
    expect(() => resolveAdminCredentials([], { ...LOCAL, ...missing })).toThrow("ADMIN_EMAIL and ADMIN_PASSWORD");
  });

  it("rejects --email without a value", () => {
    expect(() => resolveAdminCredentials(["--email"], LOCAL)).toThrow("--email");
  });
});
