import type { Komsel, KomselInput, PublicKomsel } from "@/features/komsel/models/komsel";
import { getPool } from "@/shared/data/db";
import { containsPattern } from "@/shared/data/search";
import { inTransaction, Queryable } from "@/shared/data/transaction";

const LIVE = "deleted_at IS NULL";
// Deleted contacts drop out of the join, so their komsel reads as having no PIC. Hidden contacts still count.
const WITH_LIVE_PIC = `LEFT JOIN contacts c ON c.id = k.pic_contact_id AND c.${LIVE}`;
const PIC = `CASE WHEN c.id IS NULL THEN NULL
  ELSE json_build_object('name', c.name, 'mobileNumber', c.mobile_number) END AS pic`;
const PUBLIC_COLUMNS = `k.id, k.code, k.name, k.location, ${PIC}`;
const COLUMNS = `${PUBLIC_COLUMNS}, c.id AS "picContactId"`;
const SAVED_COLUMNS = "id, code, name, location, pic_contact_id";
const SORTED = "ORDER BY k.name, k.id";
const LIVE_MATCHING = `WHERE k.${LIVE}
  AND ($1::text IS NULL OR k.code ILIKE $1 OR k.name ILIKE $1 OR c.name ILIKE $1 OR k.location ILIKE $1)`;

type PageQuery = { search?: string; page: number; pageSize: number };

async function selectOne(client: Queryable, sql: string, values: unknown[]): Promise<Komsel | null> {
  const { rows } = await client.query(sql, values);
  return (rows[0] as Komsel | undefined) ?? null;
}

const toValues = ({ code, name, picContactId, location }: KomselInput) => [code, name, picContactId, location];

/** Reads a written row back with its PIC, in the same statement as the write. */
const withPic = (writeSql: string) =>
  `WITH saved AS (${writeSql} RETURNING ${SAVED_COLUMNS}) SELECT ${COLUMNS} FROM saved k ${WITH_LIVE_PIC}`;

// Serialises writes per code, so two admins cannot save the same code at once.
export function withCodeLock<Result>(code: string, work: (client: Queryable) => Promise<Result>): Promise<Result> {
  return inTransaction(getPool(), async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`komsel:${code}`]);
    return work(client);
  });
}

export async function findAll(): Promise<PublicKomsel[]> {
  const { rows } = await getPool().query<PublicKomsel>(
    `SELECT ${PUBLIC_COLUMNS} FROM komsels k ${WITH_LIVE_PIC} WHERE k.${LIVE} ${SORTED}`,
  );
  return rows;
}

export async function findPage({ search, page, pageSize }: PageQuery): Promise<{ items: Komsel[]; total: number }> {
  const pattern = search ? containsPattern(search) : null;
  const { rows } = await getPool().query<Komsel>(
    `SELECT ${COLUMNS} FROM komsels k ${WITH_LIVE_PIC} ${LIVE_MATCHING} ${SORTED} LIMIT $2 OFFSET $3`,
    [pattern, pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(*) AS total FROM komsels k ${WITH_LIVE_PIC} ${LIVE_MATCHING}`,
    [pattern],
  );
  return { items: rows, total: Number(countRows[0].total) };
}

export function findById(client: Queryable, id: string): Promise<Komsel | null> {
  return selectOne(client, `SELECT ${COLUMNS} FROM komsels k ${WITH_LIVE_PIC} WHERE k.id = $1 AND k.${LIVE}`, [id]);
}

export async function findIdByCode(client: Queryable, code: string): Promise<string | null> {
  const { rows } = await client.query(`SELECT id FROM komsels WHERE code = $1 AND ${LIVE}`, [code]);
  return (rows as { id: string }[])[0]?.id ?? null;
}

export async function isLiveContact(client: Queryable, contactId: string): Promise<boolean> {
  const { rows } = await client.query(
    `SELECT EXISTS (SELECT 1 FROM contacts WHERE id = $1 AND ${LIVE}) AS "isLive"`,
    [contactId],
  );
  return (rows as { isLive: boolean }[])[0]?.isLive === true;
}

export async function insert(client: Queryable, input: KomselInput): Promise<Komsel> {
  const sql = withPic("INSERT INTO komsels (code, name, pic_contact_id, location) VALUES ($1, $2, $3, $4)");
  return (await selectOne(client, sql, toValues(input))) as Komsel;
}

export function update(client: Queryable, id: string, input: KomselInput): Promise<Komsel | null> {
  const sql = withPic(`UPDATE komsels SET code = $2, name = $3, pic_contact_id = $4, location = $5, updated_at = now()
     WHERE id = $1 AND ${LIVE}`);
  return selectOne(client, sql, [id, ...toValues(input)]);
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE komsels SET deleted_at = now(), updated_at = now() WHERE id = $1 AND ${LIVE}`,
    [id],
  );
  return rowCount === 1;
}
