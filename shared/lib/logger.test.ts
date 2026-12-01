import { afterEach, describe, expect, it, vi } from "vitest";
import { createLogger } from "./logger";

function capture(level = "info") {
  const lines: string[] = [];
  const logger = createLogger({ level }, { write: (line: string) => void lines.push(line) });
  return { logger, entries: () => lines.map((line) => JSON.parse(line)) };
}

describe("logger", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("writes JSON lines with a level label, ISO time and message", () => {
    const { logger, entries } = capture();
    logger.info({ adminUserId: "7" }, "Admin logged in");

    const [entry] = entries();
    expect(entry).toMatchObject({ level: "info", msg: "Admin logged in", adminUserId: "7" });
    expect(new Date(entry.time).toISOString()).toBe(entry.time);
  });

  it.each(["password", "passwordHash", "token", "tokenHash", "cookie", "authorization", "set-cookie", "connectionString", "databaseUrl"])(
    "redacts %s at the top level and one level deep",
    (key) => {
      const { logger, entries } = capture();
      logger.info({ [key]: "s3cret", nested: { [key]: "s3cret" } }, "x");

      expect(JSON.stringify(entries())).not.toContain("s3cret");
      expect(entries()[0].nested[key]).toBe("[redacted]");
    },
  );

  it("serialises errors with their stack", () => {
    const { logger, entries } = capture();
    logger.error({ err: new Error("boom") }, "Failed");
    expect(entries()[0].err).toMatchObject({ message: "boom", stack: expect.stringContaining("boom") });
  });

  it("drops lines below the level", () => {
    const { logger, entries } = capture("error");
    logger.info("a");
    logger.warn("b");
    logger.error("c");
    expect(entries().map((entry) => entry.msg)).toEqual(["c"]);
  });

  it("takes the default level from LOG_LEVEL", () => {
    vi.stubEnv("LOG_LEVEL", "warn");
    expect(createLogger().level).toBe("warn");
  });

  it("is silent in tests by default", () => {
    expect(createLogger().level).toBe("silent");
  });
});
