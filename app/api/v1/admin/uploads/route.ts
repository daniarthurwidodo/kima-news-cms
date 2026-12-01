import { requireAdmin } from "@/features/auth/lib/session";
import { storeImage } from "@/features/uploads/services/uploadService";
import { handleRoute, readFormData } from "@/shared/lib/handleRoute";
import { created } from "@/shared/lib/http";

export const POST = handleRoute(async (request: Request) => {
  await requireAdmin(request);
  const form = await readFormData(request);
  return created(await storeImage(form.get("file")));
});
