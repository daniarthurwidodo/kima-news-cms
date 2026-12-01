import { getPool } from "@/data/db";
import { logger } from "@/lib/logger";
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
    logger.error("Database task failed", { error: error instanceof Error ? error.message : String(error) });
    process.exitCode = 1;
  }
}
