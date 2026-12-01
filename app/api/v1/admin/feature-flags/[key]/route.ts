import { requireAdmin } from "@/features/auth/lib/session";
import { setFlag } from "@/features/featureFlags/services/featureFlagService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

type FlagContext = { params: Promise<{ key: string }> };

export const PATCH = handleRoute(async (request: Request, context: FlagContext) => {
  const admin = await requireAdmin(request);
  const { key } = await context.params;
  return ok(await setFlag(key, await readJsonBody(request), admin.id));
});
