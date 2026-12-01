type Queryable = { query(sql: string, values?: unknown[]): Promise<{ rows: unknown[] }> };
export type MigrationPool = Queryable & { connect(): Promise<Queryable & { release(): void }> };
export type SqlFiles = { list(): Promise<string[]>; read(fileName: string): Promise<string> };

const UP_SUFFIX = ".up.sql";
const DOWN_SUFFIX = ".down.sql";
const SQL_SUFFIX = ".sql";
const CREATE_TRACKING_TABLE = `CREATE TABLE IF NOT EXISTS schema_migrations (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

export function pendingMigrations(fileNames: string[], applied: string[]): string[] {
  return fileNames
    .filter((fileName) => fileName.endsWith(UP_SUFFIX))
    .map((fileName) => fileName.slice(0, -UP_SUFFIX.length))
    .filter((name) => !applied.includes(name))
    .sort();
}

async function appliedMigrations(pool: MigrationPool): Promise<string[]> {
  await pool.query(CREATE_TRACKING_TABLE);
  const { rows } = await pool.query("SELECT name FROM schema_migrations ORDER BY id");
  return (rows as { name: string }[]).map((row) => row.name);
}

async function inTransaction(pool: MigrationPool, work: (client: Queryable) => Promise<void>): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await work(client);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function migrateUp(pool: MigrationPool, files: SqlFiles): Promise<string[]> {
  const pending = pendingMigrations(await files.list(), await appliedMigrations(pool));
  for (const name of pending) {
    const sql = await files.read(`${name}${UP_SUFFIX}`);
    await inTransaction(pool, async (client) => {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    });
  }
  return pending;
}

export async function rollbackLast(pool: MigrationPool, files: SqlFiles): Promise<string | null> {
  const last = (await appliedMigrations(pool)).at(-1);
  if (!last) return null;

  const sql = await files.read(`${last}${DOWN_SUFFIX}`);
  await inTransaction(pool, async (client) => {
    await client.query(sql);
    await client.query("DELETE FROM schema_migrations WHERE name = $1", [last]);
  });
  return last;
}

export async function runSeeds(
  pool: MigrationPool,
  files: SqlFiles,
  guard: { isProduction: boolean; isForced: boolean },
): Promise<string[]> {
  if (guard.isProduction && !guard.isForced) throw new Error("Refusing to seed production without --force");

  const seeds = (await files.list()).filter((fileName) => fileName.endsWith(SQL_SUFFIX)).sort();
  for (const seed of seeds) {
    const sql = await files.read(seed);
    await inTransaction(pool, async (client) => {
      await client.query(sql);
    });
  }
  return seeds;
}
