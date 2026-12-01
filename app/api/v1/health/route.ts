import { connection } from "next/server";
import { handleRoute } from "@/lib/handleRoute";
import { ok, serviceUnavailable } from "@/lib/http";
import { HEALTH_STATUS } from "@/models/health";
import { checkHealth } from "@/services/healthService";

export const GET = handleRoute(async () => {
  await connection();
  const health = await checkHealth();
  return health.status === HEALTH_STATUS.OK ? ok(health) : serviceUnavailable(health);
});
