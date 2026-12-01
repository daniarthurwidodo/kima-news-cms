import { requireAdmin } from "@/features/auth/lib/session";
import { deletePersembahan, updatePersembahan } from "@/features/persembahan/services/persembahanService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type PersembahanContext = { params: Promise<{ id: string }> };

export const PUT = handleRoute(async (request: Request, context: PersembahanContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await updatePersembahan(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: PersembahanContext) => {
  await requireAdmin(request);
  await deletePersembahan((await context.params).id);
  return noContent();
});
