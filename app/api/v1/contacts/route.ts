import { connection } from "next/server";
import { listPublicContacts } from "@/features/contacts/services/contactService";
import { FEATURE_FLAG } from "@/features/featureFlags/models/featureFlag";
import { assertFeatureEnabled } from "@/features/featureFlags/services/featureFlagService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async () => {
  await connection();
  await assertFeatureEnabled(FEATURE_FLAG.CONTACTS);
  return ok(await listPublicContacts());
});
