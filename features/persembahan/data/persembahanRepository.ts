import type { Persembahan, PersembahanInput } from "@/features/persembahan/models/persembahan";
import { getPool } from "@/shared/data/db";

const COLUMNS = `id, jenis, pic, pic_phone AS "picPhone", account_number AS "accountNumber",
  bank_name AS "bankName", account_holder AS "accountHolder", sort_order AS "sortOrder"`;
const LIVE = "deleted_at IS NULL";
const DISPLAY_ORDER = "ORDER BY sort_order, jenis, id";

type PageQuery = { page: number; pageSize: number };

const toValues = (input: PersembahanInput) => [
  input.jenis, input.pic, input.picPhone, input.accountNumber, input.bankName, input.accountHolder, input.sortOrder,
];

export async function findAll(): Promise<Persembahan[]> {
  const { rows } = await getPool().query<Persembahan>(`SELECT ${COLUMNS} FROM persembahans WHERE ${LIVE} ${DISPLAY_ORDER}`);
  return rows;
}

export async function findPage({ page, pageSize }: PageQuery): Promise<{ items: Persembahan[]; total: number }> {
  const { rows } = await getPool().query<Persembahan>(
    `SELECT ${COLUMNS} FROM persembahans WHERE ${LIVE} ${DISPLAY_ORDER} LIMIT $1 OFFSET $2`,
    [pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(id) AS total FROM persembahans WHERE ${LIVE}`,
  );
  return { items: rows, total: Number(countRows[0].total) };
}

export async function insert(input: PersembahanInput): Promise<Persembahan> {
  const { rows } = await getPool().query<Persembahan>(
    `INSERT INTO persembahans (jenis, pic, pic_phone, account_number, bank_name, account_holder, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ${COLUMNS}`,
    toValues(input),
  );
  return rows[0];
}

export async function update(id: string, input: PersembahanInput): Promise<Persembahan | null> {
  const { rows } = await getPool().query<Persembahan>(
    `UPDATE persembahans
     SET jenis = $1, pic = $2, pic_phone = $3, account_number = $4, bank_name = $5, account_holder = $6,
         sort_order = $7, updated_at = now()
     WHERE id = $8 AND ${LIVE} RETURNING ${COLUMNS}`,
    [...toValues(input), id],
  );
  return rows[0] ?? null;
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE persembahans SET deleted_at = now(), updated_at = now() WHERE id = $1 AND ${LIVE}`,
    [id],
  );
  return rowCount === 1;
}
