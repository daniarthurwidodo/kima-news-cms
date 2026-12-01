import { requireAdmin } from "@/features/auth/lib/session";
import { deletePrayerRequest, setPrayerRequestStatus } from "@/features/prayerRequests/services/prayerRequestService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type PrayerRequestContext = { params: Promise<{ id: string }> };

export const PATCH = handleRoute(async (request: Request, context: PrayerRequestContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await setPrayerRequestStatus(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: PrayerRequestContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  await deletePrayerRequest(id);
  return noContent();
});
