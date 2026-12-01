import { requireAdmin } from "@/features/auth/lib/session";
import { createPersembahan, listPersembahans } from "@/features/persembahan/services/persembahanService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { created, okList } from "@/shared/lib/http";

export const GET = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  const query = Object.fromEntries(new URL(request.url).searchParams);
  const { items, meta } = await listPersembahans(query);
  return okList(items, meta);
});

export const POST = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  return created(await createPersembahan(await readJsonBody(request)));
});
