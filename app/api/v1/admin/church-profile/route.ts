import { requireAdmin } from "@/features/auth/lib/session";
import { getAdminChurchProfile, updateChurchProfile } from "@/features/churchProfile/services/churchProfileService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return ok(await getAdminChurchProfile());
});

export const PUT = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return ok(await updateChurchProfile(await readJsonBody(request)));
});
