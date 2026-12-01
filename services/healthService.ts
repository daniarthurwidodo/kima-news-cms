import { pingDatabase } from "@/data/healthRepository";
import { logger } from "@/lib/logger";
import { DATABASE_STATUS, Health, HEALTH_STATUS } from "@/models/health";

export async function checkHealth(): Promise<Health> {
  const timestamp = new Date().toISOString();
  try {
    await pingDatabase();
    return { status: HEALTH_STATUS.OK, database: DATABASE_STATUS.UP, timestamp };
  } catch (error) {
    logger.error("Database health check failed", { error: String(error) });
    return { status: HEALTH_STATUS.ERROR, database: DATABASE_STATUS.DOWN, timestamp };
  }
}
