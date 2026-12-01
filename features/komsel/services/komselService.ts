import * as repository from "@/features/komsel/data/komselRepository";
import {
  Komsel, komselInputSchema, komselListQuerySchema, PIC_CONTACT_NOT_FOUND_MESSAGE, PublicKomsel,
} from "@/features/komsel/models/komsel";
import type { Queryable } from "@/shared/data/transaction";
import { ConflictError, NotFoundError, ValidationError } from "@/shared/lib/errors";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { parseIdParam, parseOrThrow } from "@/shared/lib/validation";

const CODE_TAKEN_MESSAGE = "Kode sudah dipakai";

async function assertCodeFree(client: Queryable, code: string, ownId?: string): Promise<void> {
  const takenBy = await repository.findIdByCode(client, code);
  if (takenBy && takenBy !== ownId) throw new ConflictError(CODE_TAKEN_MESSAGE, { code: CODE_TAKEN_MESSAGE });
}

// A contact deleted after this check only leaves the komsel without a PIC, which is an allowed state.
async function assertPicContactLive(client: Queryable, contactId: string): Promise<void> {
  if (await repository.isLiveContact(client, contactId)) return;
  throw new ValidationError(undefined, { picContactId: PIC_CONTACT_NOT_FOUND_MESSAGE });
}

export function listPublicKomsels(): Promise<PublicKomsel[]> {
  return repository.findAll();
}

export async function listKomsels(query: unknown): Promise<{ items: Komsel[]; meta: PageMeta }> {
  const { q, page, pageSize } = parseOrThrow(komselListQuerySchema, query);
  const { items, total } = await repository.findPage({ search: q, page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function createKomsel(input: unknown): Promise<Komsel> {
  const values = parseOrThrow(komselInputSchema, input);
  const created = await repository.withCodeLock(values.code, async (client) => {
    await assertPicContactLive(client, values.picContactId);
    await assertCodeFree(client, values.code);
    return repository.insert(client, values);
  });
  logger.info({ komselId: created.id }, "Komsel created");
  return created;
}

export async function updateKomsel(rawId: string, input: unknown): Promise<Komsel> {
  const id = parseIdParam(rawId);
  const values = parseOrThrow(komselInputSchema, input);
  const updated = await repository.withCodeLock(values.code, async (client) => {
    if (!(await repository.findById(client, id))) throw new NotFoundError();
    await assertPicContactLive(client, values.picContactId);
    await assertCodeFree(client, values.code, id);
    return repository.update(client, id, values);
  });
  if (!updated) throw new NotFoundError();
  logger.info({ komselId: id }, "Komsel updated");
  return updated;
}

export async function deleteKomsel(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await repository.softDelete(id))) throw new NotFoundError();
  logger.info({ komselId: id }, "Komsel deleted");
}
