import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listPublicDates } from "@/features/renungan/services/renunganService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await assertFeatureEnabled(FEATURE_FLAG.RENUNGAN);
  return ok(await listPublicDates(new URL(request.url).searchParams.get("month")));
});
