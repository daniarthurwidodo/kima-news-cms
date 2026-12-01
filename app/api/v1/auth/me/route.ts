import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";
import { requireAdmin } from "@/features/auth/lib/session";

export const GET = handleRoute(async (request: Request) => {
  const { email } = await requireAdmin(request);
  return ok({ email });
});
