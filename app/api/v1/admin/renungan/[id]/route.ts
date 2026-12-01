import { requireAdmin } from "@/features/auth/lib/session";
import { deleteRenungan, updateRenungan } from "@/features/renungan/services/renunganService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type RenunganContext = { params: Promise<{ id: string }> };

export const PUT = handleRoute(async (request: Request, context: RenunganContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await updateRenungan(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: RenunganContext) => {
  await requireAdmin(request);
  await deleteRenungan((await context.params).id);
  return noContent();
});
