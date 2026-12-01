import { logger } from "@/shared/lib/logger";
import { runSeeds } from "./migrationRunner";
import { runDatabaseTask } from "./runDatabaseTask";
import { sqlDirectory } from "./sqlDirectory";

const FORCE_FLAG = "--force";
const PRODUCTION_ENV = "production";

void runDatabaseTask(async (pool) => {
  const seeded = await runSeeds(pool, sqlDirectory("db/seeds"), {
    isProduction: process.env.NODE_ENV === PRODUCTION_ENV,
    isForced: process.argv.includes(FORCE_FLAG),
  });
  logger.info({ files: seeded }, "Seeded");
});
