import * as repository from "@/features/renungan/data/renunganRepository";
import { dateSchema, monthSchema, Renungan, renunganInputSchema } from "@/features/renungan/models/renungan";
import type { Queryable } from "@/shared/data/transaction";
import { ConflictError, NotFoundError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { todayInAppZone } from "@/shared/lib/time";
import { parseIdParam, parseOrThrow } from "@/shared/lib/validation";

const DATE_TAKEN_MESSAGE = "Tanggal ini sudah memiliki renungan";

async function findOrThrow(date: string): Promise<Renungan> {
  const renungan = await repository.findByDate(date);
  if (!renungan) throw new NotFoundError();
  return renungan;
}

async function assertDateFree(client: Queryable, date: string, ownId?: string): Promise<void> {
  const takenBy = await repository.findIdByDate(client, date);
  if (takenBy && takenBy !== ownId) throw new ConflictError(DATE_TAKEN_MESSAGE, { date: DATE_TAKEN_MESSAGE });
}

export function getToday(): Promise<Renungan> {
  return findOrThrow(todayInAppZone());
}

export async function getPublicByDate(input: unknown): Promise<Renungan> {
  const date = parseOrThrow(dateSchema, input);
  // ISO dates compare correctly as text. A future date looks like it does not exist.
  if (date > todayInAppZone()) throw new NotFoundError();
  return findOrThrow(date);
}

export async function listPublicDates(input: unknown): Promise<string[]> {
  return repository.findDatesInMonth(parseOrThrow(monthSchema, input), todayInAppZone());
}

export async function listMonth(input: unknown): Promise<Renungan[]> {
  return repository.findByMonth(parseOrThrow(monthSchema, input));
}

export async function createRenungan(input: unknown): Promise<Renungan> {
  const values = parseOrThrow(renunganInputSchema, input);
  const created = await repository.withDateLock(values.date, async (client) => {
    await assertDateFree(client, values.date);
    return repository.insert(client, values);
  });
  logger.info({ renunganId: created.id, date: created.date }, "Renungan created");
  return created;
}

export async function updateRenungan(rawId: string, input: unknown): Promise<Renungan> {
  const id = parseIdParam(rawId);
  const values = parseOrThrow(renunganInputSchema, input);
  const updated = await repository.withDateLock(values.date, async (client) => {
    if (!(await repository.findById(client, id))) throw new NotFoundError();
    await assertDateFree(client, values.date, id);
    return repository.update(client, id, values);
  });
  if (!updated) throw new NotFoundError();
  logger.info({ renunganId: id, date: updated.date }, "Renungan updated");
  return updated;
}

export async function deleteRenungan(rawId: string): Promise<void> {
  const id = parseIdParam(rawId);
  if (!(await repository.softDelete(id))) throw new NotFoundError();
  logger.info({ renunganId: id }, "Renungan deleted");
}
