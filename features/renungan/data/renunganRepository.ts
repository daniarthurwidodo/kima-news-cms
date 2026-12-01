import type { Renungan, RenunganInput } from "@/features/renungan/models/renungan";
import { getPool } from "@/shared/data/db";
import { inTransaction, Queryable } from "@/shared/data/transaction";

// DATE is selected as text: node-pg would turn it into a local-midnight Date and shift the day.
const DATE_AS_TEXT = "to_char(date, 'YYYY-MM-DD')";
const COLUMNS = `id, ${DATE_AS_TEXT} AS date, judul, ayat, isi_ayat AS "isiAyat", deskripsi, image_url AS "imageUrl"`;
const IN_MONTH = "date >= $1::date AND date < $1::date + interval '1 month' AND deleted_at IS NULL";

const firstDayOf = (month: string) => `${month}-01`;

async function selectOne(client: Queryable, sql: string, values: unknown[]): Promise<Renungan | null> {
  const { rows } = await client.query(sql, values);
  return (rows[0] as Renungan | undefined) ?? null;
}

// Serialises writes per date, so two admins cannot create the same day.
export function withDateLock<Result>(date: string, work: (client: Queryable) => Promise<Result>): Promise<Result> {
  return inTransaction(getPool(), async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`renungan:${date}`]);
    return work(client);
  });
}

export function findByDate(date: string): Promise<Renungan | null> {
  return selectOne(getPool(), `SELECT ${COLUMNS} FROM renungan WHERE date = $1 AND deleted_at IS NULL`, [date]);
}

export function findById(client: Queryable, id: string): Promise<Renungan | null> {
  return selectOne(client, `SELECT ${COLUMNS} FROM renungan WHERE id = $1 AND deleted_at IS NULL`, [id]);
}

export async function findByMonth(month: string): Promise<Renungan[]> {
  const sql = `SELECT ${COLUMNS} FROM renungan WHERE ${IN_MONTH} ORDER BY renungan.date`;
  const { rows } = await getPool().query<Renungan>(sql, [firstDayOf(month)]);
  return rows;
}

export async function findDatesInMonth(month: string, untilDate: string): Promise<string[]> {
  const sql = `SELECT ${DATE_AS_TEXT} AS date FROM renungan
     WHERE ${IN_MONTH} AND renungan.date <= $2 ORDER BY renungan.date`;
  const { rows } = await getPool().query<{ date: string }>(sql, [firstDayOf(month), untilDate]);
  return rows.map((row) => row.date);
}

export async function findIdByDate(client: Queryable, date: string): Promise<string | null> {
  const { rows } = await client.query("SELECT id FROM renungan WHERE date = $1 AND deleted_at IS NULL", [date]);
  return (rows as { id: string }[])[0]?.id ?? null;
}

const toValues = ({ date, judul, ayat, isiAyat, deskripsi, imageUrl }: RenunganInput) => [
  date, judul, ayat, isiAyat, deskripsi, imageUrl,
];

export async function insert(client: Queryable, input: RenunganInput): Promise<Renungan> {
  const sql = `INSERT INTO renungan (date, judul, ayat, isi_ayat, deskripsi, image_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`;
  return (await selectOne(client, sql, toValues(input))) as Renungan;
}

export function update(client: Queryable, id: string, input: RenunganInput): Promise<Renungan | null> {
  const sql = `UPDATE renungan
     SET date = $2, judul = $3, ayat = $4, isi_ayat = $5, deskripsi = $6, image_url = $7, updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL RETURNING ${COLUMNS}`;
  return selectOne(client, sql, [id, ...toValues(input)]);
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "UPDATE renungan SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL",
    [id],
  );
  return rowCount === 1;
}
