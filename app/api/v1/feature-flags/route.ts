import { connection } from "next/server";
import { getPublicFlags } from "@/features/featureFlags/services/featureFlagService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

const SHARED_CACHE_CONTROL = "public, s-maxage=30";

export const GET = handleRoute(async () => {
  await connection();
  const response = ok(await getPublicFlags());
  response.headers.set("Cache-Control", SHARED_CACHE_CONTROL);
  return response;
});
