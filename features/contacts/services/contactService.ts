import { findAllSorted, findPage, insert, softDelete, update } from "@/features/contacts/data/contactRepository";
import { Contact, contactInputSchema } from "@/features/contacts/models/contact";
import { NotFoundError } from "@/shared/lib/errors";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { paginationSchema, parseIdParam, parseOrThrow } from "@/shared/lib/validation";

export function listPublicContacts(): Promise<Contact[]> {
  return findAllSorted();
}

export async function listContacts(query: unknown): Promise<{ items: Contact[]; meta: PageMeta }> {
  const { q, page, pageSize } = parseOrThrow(paginationSchema, query);
  const { items, total } = await findPage({ search: q, page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function createContact(input: unknown): Promise<Contact> {
  const created = await insert(parseOrThrow(contactInputSchema, input));
  logger.info({ contactId: created.id }, "Contact created");
  return created;
}

export async function updateContact(rawId: string, input: unknown): Promise<Contact> {
  const id = parseIdParam(rawId);
  const updated = await update(id, parseOrThrow(contactInputSchema, input));
  if (!updated) throw new NotFoundError();
  logger.info({ contactId: id }, "Contact updated");
  return updated;
}

export async function deleteContact(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await softDelete(id))) throw new NotFoundError();
  logger.info({ contactId: id }, "Contact deleted");
}
