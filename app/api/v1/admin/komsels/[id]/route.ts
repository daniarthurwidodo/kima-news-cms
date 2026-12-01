import { requireAdmin } from "@/features/auth/lib/session";
import { deleteKomsel, updateKomsel } from "@/features/komsel/services/komselService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type KomselContext = { params: Promise<{ id: string }> };

export const PUT = handleRoute(async (request: Request, context: KomselContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await updateKomsel(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: KomselContext) => {
  await requireAdmin(request);
  await deleteKomsel((await context.params).id);
  return noContent();
});
