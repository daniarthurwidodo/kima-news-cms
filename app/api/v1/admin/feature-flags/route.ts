import { requireAdmin } from "@/features/auth/lib/session";
import { listFlags } from "@/features/featureFlags/services/featureFlagService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return ok(await listFlags());
});
