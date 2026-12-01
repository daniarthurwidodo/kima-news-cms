import { connection } from "next/server";
import { HEALTH_STATUS } from "@/models/health";
import { checkHealth } from "@/services/healthService";

const HTTP_OK = 200;
const HTTP_SERVICE_UNAVAILABLE = 503;

export async function GET() {
  await connection();
  const health = await checkHealth();
  const httpStatus = health.status === HEALTH_STATUS.OK ? HTTP_OK : HTTP_SERVICE_UNAVAILABLE;
  return Response.json(health, { status: httpStatus });
}
