import { requireAdmin } from "@/features/auth/lib/session";
import { deleteResource, updateResource } from "@/features/resources/services/resourceService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type ResourceContext = { params: Promise<{ id: string }> };

export const PUT = handleRoute(async (request: Request, context: ResourceContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await updateResource(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: ResourceContext) => {
  await requireAdmin(request);
  await deleteResource((await context.params).id);
  return noContent();
});
