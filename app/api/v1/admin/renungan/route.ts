import { requireAdmin } from "@/features/auth/lib/session";
import { createRenungan, listMonth } from "@/features/renungan/services/renunganService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { created, ok } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return ok(await listMonth(new URL(request.url).searchParams.get("month")));
});

export const POST = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return created(await createRenungan(await readJsonBody(request)));
});
