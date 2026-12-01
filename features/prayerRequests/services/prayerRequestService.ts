import {
  findPrayerRequestPage,
  findRecentSubmissionTimes,
  insertPrayerRequest,
  softDeletePrayerRequest,
  updatePrayerRequestStatus,
  withSubmitterLock,
} from "@/features/prayerRequests/data/prayerRequestRepository";
import { submitterHashOf } from "@/features/prayerRequests/lib/submitterHash";
import {
  PrayerRequest,
  prayerRequestListQuerySchema,
  submitPrayerRequestSchema,
  updatePrayerStatusSchema,
} from "@/features/prayerRequests/models/prayerRequest";
import type { Queryable } from "@/shared/data/transaction";
import { NotFoundError, RateLimitedError } from "@/shared/lib/errors";
import { parseJsonText } from "@/shared/lib/handleRoute";
import type { PageMeta } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { secondsUntilWindowFrees } from "@/shared/lib/rateLimit";
import { parseIdParam, parseOrThrow } from "@/shared/lib/validation";

export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_MINUTES = 60;
// Looks like a normal answer to a bot that filled the honeypot.
export const HONEYPOT_ID = "0";
const RATE_LIMIT_MESSAGE = "Terlalu banyak permohonan. Coba lagi nanti.";

type Submission = { rawBody: string; ip: string };

async function assertUnderRateLimit(client: Queryable, submitterHash: string): Promise<void> {
  const recent = await findRecentSubmissionTimes(client, submitterHash, RATE_LIMIT_WINDOW_MINUTES);
  if (recent.length < RATE_LIMIT_MAX) return;

  const retryAfterSeconds = secondsUntilWindowFrees(recent[0], RATE_LIMIT_WINDOW_MINUTES);
  logger.warn({ retryAfterSeconds }, "Prayer request rate limited");
  throw new RateLimitedError(retryAfterSeconds, RATE_LIMIT_MESSAGE);
}

// The raw body is parsed only after the rate limit, so a limited sender gets 429 before any 400.
export async function submitPrayerRequest({ rawBody, ip }: Submission): Promise<{ id: string }> {
  const submitterHash = submitterHashOf(ip);
  const id = await withSubmitterLock(submitterHash, async (client) => {
    await assertUnderRateLimit(client, submitterHash);
    const { judul, deskripsi, website } = parseOrThrow(submitPrayerRequestSchema, parseJsonText(rawBody));
    if (website) return HONEYPOT_ID;
    return insertPrayerRequest(client, { judul, deskripsi, submitterHash });
  });

  if (id === HONEYPOT_ID) logger.warn("Prayer request honeypot filled");
  else logger.info({ prayerRequestId: id }, "Prayer request received");
  return { id };
}

export async function listPrayerRequests(query: unknown): Promise<{ items: PrayerRequest[]; meta: PageMeta }> {
  const { status, page, pageSize } = parseOrThrow(prayerRequestListQuerySchema, query);
  const { items, total } = await findPrayerRequestPage({ status, page, pageSize });
  return { items, meta: { page, pageSize, total } };
}

export async function setPrayerRequestStatus(rawId: string, input: unknown): Promise<PrayerRequest> {
  const id = parseIdParam(rawId);
  const { status } = parseOrThrow(updatePrayerStatusSchema, input);
  const updated = await updatePrayerRequestStatus(id, status);
  if (!updated) throw new NotFoundError();
  return updated;
}

export async function deletePrayerRequest(rawId: string): Promise<void> {
  if (!(await softDeletePrayerRequest(parseIdParam(rawId)))) throw new NotFoundError();
}
