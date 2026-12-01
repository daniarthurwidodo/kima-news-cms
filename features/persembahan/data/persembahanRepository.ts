import type { Persembahan, PersembahanInput, PublicPersembahan } from "@/features/persembahan/models/persembahan";
import { getPool } from "@/shared/data/db";

const PUBLIC_COLUMNS = `p.id, p.jenis, p.account_number AS "accountNumber", p.bank_name AS "bankName",
  p.account_holder AS "accountHolder", p.sort_order AS "sortOrder",
  CASE WHEN c.id IS NOT NULL THEN json_build_object('name', c.name, 'mobileNumber', c.mobile_number) END AS pic`;
// c.id, not p.pic_contact_id: a deleted contact reads as "no PIC picked", so the form asks again.
const ADMIN_COLUMNS = `${PUBLIC_COLUMNS}, c.id AS "picContactId"`;
const SAVED_COLUMNS = "id, jenis, account_number, bank_name, account_holder, sort_order, pic_contact_id";
// Listed or not (07 §6): a hidden contact can still be a PIC.
const LIVE_CONTACT_JOIN = "LEFT JOIN contacts c ON c.id = p.pic_contact_id AND c.deleted_at IS NULL";
const LIVE = "deleted_at IS NULL";
const DISPLAY_ORDER = "ORDER BY p.sort_order, p.jenis, p.id";

type PageQuery = { page: number; pageSize: number };

const toValues = (input: PersembahanInput) => [
  input.jenis, input.picContactId, input.accountNumber, input.bankName, input.accountHolder, input.sortOrder,
];

const selectSavedWithPic = (writeSql: string) =>
  `WITH saved AS (${writeSql} RETURNING ${SAVED_COLUMNS})
   SELECT ${ADMIN_COLUMNS} FROM saved p ${LIVE_CONTACT_JOIN}`;

export async function findAll(): Promise<PublicPersembahan[]> {
  const { rows } = await getPool().query<PublicPersembahan>(
    `SELECT ${PUBLIC_COLUMNS} FROM persembahans p ${LIVE_CONTACT_JOIN} WHERE p.${LIVE} ${DISPLAY_ORDER}`,
  );
  return rows;
}

export async function findPage({ page, pageSize }: PageQuery): Promise<{ items: Persembahan[]; total: number }> {
  const { rows } = await getPool().query<Persembahan>(
    `SELECT ${ADMIN_COLUMNS} FROM persembahans p ${LIVE_CONTACT_JOIN} WHERE p.${LIVE} ${DISPLAY_ORDER} LIMIT $1 OFFSET $2`,
    [pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(id) AS total FROM persembahans WHERE ${LIVE}`,
  );
  return { items: rows, total: Number(countRows[0].total) };
}

export async function insert(input: PersembahanInput): Promise<Persembahan> {
  const { rows } = await getPool().query<Persembahan>(
    selectSavedWithPic(`INSERT INTO persembahans (jenis, pic_contact_id, account_number, bank_name, account_holder, sort_order)
     VALUES ($1, $2, $3, $4, $5, $6)`),
    toValues(input),
  );
  return rows[0];
}

export async function update(id: string, input: PersembahanInput): Promise<Persembahan | null> {
  const { rows } = await getPool().query<Persembahan>(
    selectSavedWithPic(`UPDATE persembahans
     SET jenis = $1, pic_contact_id = $2, account_number = $3, bank_name = $4, account_holder = $5,
         sort_order = $6, updated_at = now()
     WHERE id = $7 AND ${LIVE}`),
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

export async function isLiveContact(contactId: string): Promise<boolean> {
  const { rows } = await getPool().query<{ exists: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM contacts WHERE id = $1 AND ${LIVE}) AS "exists"`,
    [contactId],
  );
  return rows[0].exists;
}
