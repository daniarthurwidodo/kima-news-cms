import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listPublicPersembahans } from "@/features/persembahan/services/persembahanService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async () => {
  await assertFeatureEnabled(FEATURE_FLAG.PERSEMBAHAN);
  return ok(await listPublicPersembahans());
});
