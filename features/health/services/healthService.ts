import { pingDatabase } from "@/features/health/data/healthRepository";
import { logger } from "@/shared/lib/logger";
import { DATABASE_STATUS, Health, HEALTH_STATUS } from "@/features/health/models/health";

export async function checkHealth(): Promise<Health> {
  const timestamp = new Date().toISOString();
  try {
    await pingDatabase();
    return { status: HEALTH_STATUS.OK, database: DATABASE_STATUS.UP, timestamp };
  } catch (error) {
    logger.error({ err: error }, "Database health check failed");
    return { status: HEALTH_STATUS.ERROR, database: DATABASE_STATUS.DOWN, timestamp };
  }
}
