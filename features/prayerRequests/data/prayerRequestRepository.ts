import { PRAYER_STATUS, PrayerRequest, PrayerStatus } from "@/features/prayerRequests/models/prayerRequest";
import { getPool } from "@/shared/data/db";
import { inTransaction, Queryable } from "@/shared/data/transaction";

type PrayerRequestRow = Omit<PrayerRequest, "createdAt" | "updatedAt"> & { createdAt: Date; updatedAt: Date };
type NewPrayerRequest = { judul: string; deskripsi: string; submitterHash: string };
type PageQuery = { status?: PrayerStatus; page: number; pageSize: number };

const SELECT_COLUMNS = `requests.id, requests.judul, requests.deskripsi, statuses.code AS status,
  requests.created_at AS "createdAt", requests.updated_at AS "updatedAt"`;
const FROM_WITH_STATUS = `FROM prayer_requests AS requests
  JOIN prayer_request_statuses AS statuses ON statuses.id = requests.status_id`;
const STATUS_ID_BY_CODE = "(SELECT id FROM prayer_request_statuses WHERE code = $CODE AND deleted_at IS NULL)";

function toPrayerRequest(row: PrayerRequestRow): PrayerRequest {
  return { ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}

// Serialises submissions per submitter so parallel requests cannot slip past the limit.
export function withSubmitterLock<Result>(submitterHash: string, work: (client: Queryable) => Promise<Result>) {
  return inTransaction(getPool(), async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [submitterHash]);
    return work(client);
  });
}

// Soft-deleted rows still count, so deleting spam doesn't reset the limit.
export async function findRecentSubmissionTimes(client: Queryable, submitterHash: string, windowMinutes: number) {
  const { rows } = await client.query(
    `SELECT created_at FROM prayer_requests
     WHERE submitter_hash = $1 AND created_at > now() - make_interval(mins => $2)
     ORDER BY created_at`,
    [submitterHash, windowMinutes],
  );
  return (rows as { created_at: Date }[]).map((row) => row.created_at);
}

export async function insertPrayerRequest(client: Queryable, request: NewPrayerRequest): Promise<string> {
  const { rows } = await client.query(
    `INSERT INTO prayer_requests (judul, deskripsi, submitter_hash, status_id)
     VALUES ($1, $2, $3, ${STATUS_ID_BY_CODE.replace("$CODE", "$4")})
     RETURNING id`,
    [request.judul, request.deskripsi, request.submitterHash, PRAYER_STATUS.NEW],
  );
  return (rows as { id: string }[])[0].id;
}

export async function findPrayerRequestPage({ status, page, pageSize }: PageQuery) {
  const filter = "WHERE requests.deleted_at IS NULL AND ($1::text IS NULL OR statuses.code = $1)";
  const statusValue = status ?? null;
  const { rows } = await getPool().query<PrayerRequestRow>(
    `SELECT ${SELECT_COLUMNS} ${FROM_WITH_STATUS} ${filter}
     ORDER BY requests.created_at DESC, requests.id DESC
     LIMIT $2 OFFSET $3`,
    [statusValue, pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(*) AS total ${FROM_WITH_STATUS} ${filter}`,
    [statusValue],
  );
  return { items: rows.map(toPrayerRequest), total: Number(countRows[0].total) };
}

export async function updatePrayerRequestStatus(id: string, status: PrayerStatus): Promise<PrayerRequest | null> {
  const { rows } = await getPool().query<PrayerRequestRow>(
    `WITH updated AS (
       UPDATE prayer_requests
       SET status_id = ${STATUS_ID_BY_CODE.replace("$CODE", "$2")}, updated_at = now()
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING *
     )
     SELECT ${SELECT_COLUMNS} FROM updated AS requests
     JOIN prayer_request_statuses AS statuses ON statuses.id = requests.status_id`,
    [id, status],
  );
  return rows[0] ? toPrayerRequest(rows[0]) : null;
}

export async function softDeletePrayerRequest(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "UPDATE prayer_requests SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL",
    [id],
  );
  return rowCount === 1;
}
