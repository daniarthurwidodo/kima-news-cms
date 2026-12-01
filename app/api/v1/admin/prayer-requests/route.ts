import { requireAdmin } from "@/features/auth/lib/session";
import { listPrayerRequests } from "@/features/prayerRequests/services/prayerRequestService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { okList } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const { items, meta } = await listPrayerRequests(query);
  return okList(items, meta);
});
