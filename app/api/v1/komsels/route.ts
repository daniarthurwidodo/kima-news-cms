import { connection } from "next/server";
import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listPublicKomsels } from "@/features/komsel/services/komselService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async () => {
  await connection();
  await assertFeatureEnabled(FEATURE_FLAG.KOMSEL);
  return ok(await listPublicKomsels());
});
