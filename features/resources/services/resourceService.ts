import { findPage, insert, softDelete, update } from "@/features/resources/data/resourceRepository";
import { Resource, resourceInputSchema, resourceListQuerySchema } from "@/features/resources/models/resource";
import { NotFoundError } from "@/shared/lib/errors";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { parseIdParam, parseOrThrow } from "@/shared/lib/validation";

export async function listResources(query: unknown): Promise<{ items: Resource[]; meta: PageMeta }> {
  const { type, q, page, pageSize } = parseOrThrow(resourceListQuerySchema, query);
  const { items, total } = await findPage({ type, search: q, page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function createResource(input: unknown): Promise<Resource> {
  const values = parseOrThrow(resourceInputSchema, input);
  const created = await insert(values);
  if (!created) throw new NotFoundError("Tipe konten tidak ditemukan");
  logger.info({ resourceId: created.id, type: values.type }, "Resource created");
  return created;
}

export async function updateResource(rawId: string, input: unknown): Promise<Resource> {
  const id = parseIdParam(rawId);
  const values = parseOrThrow(resourceInputSchema, input);
  const updated = await update(id, values);
  if (!updated) throw new NotFoundError();
  logger.info({ resourceId: id, type: values.type }, "Resource updated");
  return updated;
}

export async function deleteResource(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await softDelete(id))) throw new NotFoundError();
  logger.info({ resourceId: id }, "Resource deleted");
}
