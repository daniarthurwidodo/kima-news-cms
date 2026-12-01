import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { clientIpOf } from "@/features/prayerRequests/lib/submitterHash";
import { submitPrayerRequest } from "@/features/prayerRequests/services/prayerRequestService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { created } from "@/shared/lib/http";

// No GET on purpose: requests are never readable publicly, and Next.js answers 405.
export const POST = handleRoute(async (request: Request) => {
  await assertFeatureEnabled(FEATURE_FLAG.PRAYER_REQUEST);
  return created(await submitPrayerRequest({ rawBody: await request.text(), ip: clientIpOf(request) }));
});
