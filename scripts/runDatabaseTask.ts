import { getPool } from "@/shared/data/db";
import { logger } from "@/shared/lib/logger";
import { MigrationPool } from "./migrationRunner";

export async function runDatabaseTask(task: (pool: MigrationPool) => Promise<void>): Promise<void> {
  try {
    const pool = getPool();
    try {
      await task(pool);
    } finally {
      await pool.end();
    }
  } catch (error) {
    logger.error({ err: error }, "Database task failed");
    process.exitCode = 1;
  }
}
