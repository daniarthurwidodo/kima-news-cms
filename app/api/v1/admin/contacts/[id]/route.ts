import { requireAdmin } from "@/features/auth/lib/session";
import { deleteContact, updateContact } from "@/features/contacts/services/contactService";
import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { noContent, ok } from "@/shared/lib/http";

type ContactContext = { params: Promise<{ id: string }> };

export const PUT = handleRoute(async (request: Request, context: ContactContext) => {
  await requireAdmin(request);
  const { id } = await context.params;
  return ok(await updateContact(id, await readJsonBody(request)));
});

export const DELETE = handleRoute(async (request: Request, context: ContactContext) => {
  await requireAdmin(request);
  await deleteContact((await context.params).id);
  return noContent();
});
