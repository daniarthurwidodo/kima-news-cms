import { requireAdmin } from "@/features/auth/lib/session";
import { listContactOptions } from "@/features/contacts/services/contactService";
import { handleRoute } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return ok(await listContactOptions());
});
