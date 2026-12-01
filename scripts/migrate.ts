import { logger } from "@/lib/logger";
import { migrateUp, rollbackLast } from "./migrationRunner";
import { runDatabaseTask } from "./runDatabaseTask";
import { sqlDirectory } from "./sqlDirectory";

const ROLLBACK_FLAG = "--down";
const migrations = sqlDirectory("db/migrations");

void runDatabaseTask(async (pool) => {
  if (process.argv.includes(ROLLBACK_FLAG)) {
    logger.info("Rolled back", { migration: await rollbackLast(pool, migrations) });
    return;
  }
  logger.info("Migrated", { applied: await migrateUp(pool, migrations) });
});
