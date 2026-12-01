import { findAll, findPage, insert, softDelete, update } from "@/features/persembahan/data/persembahanRepository";
import { Persembahan, persembahanInputSchema } from "@/features/persembahan/models/persembahan";
import { NotFoundError } from "@/shared/lib/errors";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { paginationSchema, parseIdParam, parseOrThrow } from "@/shared/lib/validation";

export function listPublicPersembahans(): Promise<Persembahan[]> {
  return findAll();
}

export async function listPersembahans(query: unknown): Promise<{ items: Persembahan[]; meta: PageMeta }> {
  const { page, pageSize } = parseOrThrow(paginationSchema, query);
  const { items, total } = await findPage({ page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function createPersembahan(input: unknown): Promise<Persembahan> {
  const created = await insert(parseOrThrow(persembahanInputSchema, input));
  logger.info({ persembahanId: created.id }, "Persembahan created");
  return created;
}

export async function updatePersembahan(rawId: string, input: unknown): Promise<Persembahan> {
  const id = parseIdParam(rawId);
  const updated = await update(id, parseOrThrow(persembahanInputSchema, input));
  if (!updated) throw new NotFoundError();
  logger.info({ persembahanId: id }, "Persembahan updated");
  return updated;
}

export async function deletePersembahan(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await softDelete(id))) throw new NotFoundError();
  logger.info({ persembahanId: id }, "Persembahan deleted");
}
