import { connection } from "next/server";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok, serviceUnavailable } from "@/shared/lib/http";
import { HEALTH_STATUS } from "@/features/health/models/health";
import { checkHealth } from "@/features/health/services/healthService";

export const GET = handleRoute(async () => {
  await connection();
  const health = await checkHealth();
  return health.status === HEALTH_STATUS.OK ? ok(health) : serviceUnavailable(health);
});
