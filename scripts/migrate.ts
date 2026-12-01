import { logger } from "@/shared/lib/logger";
import { migrateUp, rollbackLast } from "./migrationRunner";
import { runDatabaseTask } from "./runDatabaseTask";
import { sqlDirectory } from "./sqlDirectory";

const ROLLBACK_FLAG = "--down";
const migrations = sqlDirectory("db/migrations");

void runDatabaseTask(async (pool) => {
  if (process.argv.includes(ROLLBACK_FLAG)) {
    logger.info({ migration: await rollbackLast(pool, migrations) }, "Rolled back");
    return;
  }
  logger.info({ applied: await migrateUp(pool, migrations) }, "Migrated");
});
