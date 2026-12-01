import { describe, expect, it, vi } from "vitest";
import { migrateUp, pendingMigrations, rollbackLast, runSeeds } from "./migrationRunner";

const FILES = ["002_b.up.sql", "001_a.up.sql", "001_a.down.sql", "002_b.down.sql", "notes.md"];

function fakePool(applied: string[]) {
  const statements: string[] = [];
  const query = vi.fn(async (sql: string, values?: unknown[]) => {
    statements.push(values ? `${sql} [${values.join(",")}]` : sql);
    if (!sql.startsWith("SELECT name")) return { rows: [] };
    return { rows: applied.map((name) => ({ name })) };
  });
  const client = { query, release: vi.fn() };
  return { pool: { query, connect: vi.fn(async () => client) }, statements };
}

const files = { list: async () => FILES, read: async (fileName: string) => `-- ${fileName}` };

describe("pendingMigrations", () => {
  it("returns unapplied up files in name order", () => {
    expect(pendingMigrations(FILES, [])).toEqual(["001_a", "002_b"]);
    expect(pendingMigrations(FILES, ["001_a"])).toEqual(["002_b"]);
  });
});

describe("migrateUp", () => {
  it("applies each pending migration in its own transaction", async () => {
    const { pool, statements } = fakePool(["001_a"]);
    expect(await migrateUp(pool, files)).toEqual(["002_b"]);
    expect(statements.slice(-4)).toEqual([
      "BEGIN",
      "-- 002_b.up.sql",
      "INSERT INTO schema_migrations (name) VALUES ($1) [002_b]",
      "COMMIT",
    ]);
    expect(statements).not.toContain("-- 001_a.up.sql");
  });

  it("does nothing when everything is applied", async () => {
    const { pool, statements } = fakePool(["001_a", "002_b"]);
    expect(await migrateUp(pool, files)).toEqual([]);
    expect(statements).not.toContain("BEGIN");
  });

  it("rolls the transaction back when a migration fails", async () => {
    const { pool, statements } = fakePool([]);
    const broken = { ...files, read: async () => "BROKEN" };
    pool.query.mockImplementation(async (sql: string) => {
      statements.push(sql);
      if (sql === "BROKEN") throw new Error("syntax error");
      return { rows: [] };
    });
    await expect(migrateUp(pool, broken)).rejects.toThrow("syntax error");
    expect(statements.at(-1)).toBe("ROLLBACK");
  });
});

describe("rollbackLast", () => {
  it("runs the last migration's down file and removes its row", async () => {
    const { pool, statements } = fakePool(["002_b"]);
    expect(await rollbackLast(pool, files)).toBe("002_b");
    expect(statements).toContain("-- 002_b.down.sql");
    expect(statements).toContain("DELETE FROM schema_migrations WHERE name = $1 [002_b]");
  });

  it("returns null when nothing is applied", async () => {
    const { pool } = fakePool([]);
    expect(await rollbackLast(pool, files)).toBeNull();
  });
});

describe("runSeeds", () => {
  it("runs seed files in name order", async () => {
    const { pool, statements } = fakePool([]);
    const seeds = { list: async () => ["002_y.sql", "001_x.sql", ".gitkeep"], read: files.read };
    expect(await runSeeds(pool, seeds, { isProduction: false, isForced: false })).toEqual(["001_x.sql", "002_y.sql"]);
    expect(statements).toContain("-- 001_x.sql");
  });

  it("refuses to seed production without --force", async () => {
    const { pool } = fakePool([]);
    await expect(runSeeds(pool, files, { isProduction: true, isForced: false })).rejects.toThrow("--force");
  });
});
