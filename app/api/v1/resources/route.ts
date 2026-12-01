import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { listResources } from "@/features/resources/services/resourceService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { okList } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await assertFeatureEnabled(FEATURE_FLAG.RESOURCES);
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const { items, meta } = await listResources(query);
  return okList(items, meta);
});
