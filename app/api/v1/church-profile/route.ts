import { connection } from "next/server";
import { getPublicChurchProfile } from "@/features/churchProfile/services/churchProfileService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

const SHARED_CACHE_CONTROL = "public, s-maxage=60";

export const GET = handleRoute(async () => {
  await connection();
  const response = ok(await getPublicChurchProfile());
  response.headers.set("Cache-Control", SHARED_CACHE_CONTROL);
  return response;
});
