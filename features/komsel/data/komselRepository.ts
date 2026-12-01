import type { Komsel, KomselInput } from "@/features/komsel/models/komsel";
import { getPool } from "@/shared/data/db";
import { containsPattern } from "@/shared/data/search";
import { inTransaction, Queryable } from "@/shared/data/transaction";

const COLUMNS = "id, code, name, pic, location";
const LIVE = "deleted_at IS NULL";
const LIVE_MATCHING = `WHERE ${LIVE}
  AND ($1::text IS NULL OR code ILIKE $1 OR name ILIKE $1 OR pic ILIKE $1 OR location ILIKE $1)`;

type PageQuery = { search?: string; page: number; pageSize: number };

async function selectOne(client: Queryable, sql: string, values: unknown[]): Promise<Komsel | null> {
  const { rows } = await client.query(sql, values);
  return (rows[0] as Komsel | undefined) ?? null;
}

const toValues = ({ code, name, pic, location }: KomselInput) => [code, name, pic, location];

// Serialises writes per code, so two admins cannot save the same code at once.
export function withCodeLock<Result>(code: string, work: (client: Queryable) => Promise<Result>): Promise<Result> {
  return inTransaction(getPool(), async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`komsel:${code}`]);
    return work(client);
  });
}

export async function findAll(): Promise<Komsel[]> {
  const { rows } = await getPool().query<Komsel>(`SELECT ${COLUMNS} FROM komsels WHERE ${LIVE} ORDER BY name, id`);
  return rows;
}

export async function findPage({ search, page, pageSize }: PageQuery): Promise<{ items: Komsel[]; total: number }> {
  const pattern = search ? containsPattern(search) : null;
  const { rows } = await getPool().query<Komsel>(
    `SELECT ${COLUMNS} FROM komsels ${LIVE_MATCHING} ORDER BY name, id LIMIT $2 OFFSET $3`,
    [pattern, pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(*) AS total FROM komsels ${LIVE_MATCHING}`,
    [pattern],
  );
  return { items: rows, total: Number(countRows[0].total) };
}

export function findById(client: Queryable, id: string): Promise<Komsel | null> {
  return selectOne(client, `SELECT ${COLUMNS} FROM komsels WHERE id = $1 AND ${LIVE}`, [id]);
}

export async function findIdByCode(client: Queryable, code: string): Promise<string | null> {
  const { rows } = await client.query(`SELECT id FROM komsels WHERE code = $1 AND ${LIVE}`, [code]);
  return (rows as { id: string }[])[0]?.id ?? null;
}

export async function insert(client: Queryable, input: KomselInput): Promise<Komsel> {
  const sql = `INSERT INTO komsels (code, name, pic, location) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`;
  return (await selectOne(client, sql, toValues(input))) as Komsel;
}

export function update(client: Queryable, id: string, input: KomselInput): Promise<Komsel | null> {
  const sql = `UPDATE komsels SET code = $2, name = $3, pic = $4, location = $5, updated_at = now()
     WHERE id = $1 AND ${LIVE} RETURNING ${COLUMNS}`;
  return selectOne(client, sql, [id, ...toValues(input)]);
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE komsels SET deleted_at = now(), updated_at = now() WHERE id = $1 AND ${LIVE}`,
    [id],
  );
  return rowCount === 1;
}
