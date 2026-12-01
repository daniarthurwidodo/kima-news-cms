import {
  findAll, findPage, insert, isLiveContact, softDelete, update,
} from "@/features/persembahan/data/persembahanRepository";
import {
  PIC_CONTACT_NOT_FOUND_MESSAGE, Persembahan, PersembahanInput, persembahanInputSchema, PublicPersembahan,
} from "@/features/persembahan/models/persembahan";
import { NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { paginationSchema, parseIdParam, parseOrThrow } from "@/shared/lib/validation";

export function listPublicPersembahans(): Promise<PublicPersembahan[]> {
  return findAll();
}

// Checked before the write, not inside it: a contact deleted in between only means the read shows no PIC (AC-11).
async function parsePersembahanInput(input: unknown): Promise<PersembahanInput> {
  const parsed = parseOrThrow(persembahanInputSchema, input);
  if (!(await isLiveContact(parsed.picContactId))) {
    throw new ValidationError(undefined, { picContactId: PIC_CONTACT_NOT_FOUND_MESSAGE });
  }
  return parsed;
}

export async function listPersembahans(query: unknown): Promise<{ items: Persembahan[]; meta: PageMeta }> {
  const { page, pageSize } = parseOrThrow(paginationSchema, query);
  const { items, total } = await findPage({ page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function createPersembahan(input: unknown): Promise<Persembahan> {
  const created = await insert(await parsePersembahanInput(input));
  logger.info({ persembahanId: created.id }, "Persembahan created");
  return created;
}

export async function updatePersembahan(rawId: string, input: unknown): Promise<Persembahan> {
  const id = parseIdParam(rawId);
  const updated = await update(id, await parsePersembahanInput(input));
  if (!updated) throw new NotFoundError();
  logger.info({ persembahanId: id }, "Persembahan updated");
  return updated;
}

export async function deletePersembahan(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await softDelete(id))) throw new NotFoundError();
  logger.info({ persembahanId: id }, "Persembahan deleted");
}
