import type { Contact, ContactInput, PublicContact } from "@/features/contacts/models/contact";
import { getPool } from "@/shared/data/db";
import { containsPattern } from "@/shared/data/search";
import type { ContactOption } from "@/shared/models/contactOption";

const PUBLIC_COLUMNS = `id, name, role, mobile_number AS "mobileNumber", sort_order AS "sortOrder", photo_url AS "photoUrl"`;
const COLUMNS = `${PUBLIC_COLUMNS}, is_listed AS "isListed"`;
const SORTED = "ORDER BY sort_order, name, id";
const LIVE_MATCHING = "WHERE deleted_at IS NULL AND ($1::text IS NULL OR name ILIKE $1 OR role ILIKE $1)";

type PageQuery = { search?: string; page: number; pageSize: number };

const toValues = (input: ContactInput) => [
  input.name, input.role, input.mobileNumber, input.sortOrder, input.isListed, input.photoUrl,
];

export async function findListedSorted(): Promise<PublicContact[]> {
  const { rows } = await getPool().query<PublicContact>(
    `SELECT ${PUBLIC_COLUMNS} FROM contacts WHERE deleted_at IS NULL AND is_listed = true ${SORTED}`,
  );
  return rows;
}

export async function findOptions(): Promise<ContactOption[]> {
  const { rows } = await getPool().query<ContactOption>(
    "SELECT id, name, role FROM contacts WHERE deleted_at IS NULL ORDER BY name, id",
  );
  return rows;
}

export async function findPage({ search, page, pageSize }: PageQuery): Promise<{ items: Contact[]; total: number }> {
  const pattern = search ? containsPattern(search) : null;
  const { rows } = await getPool().query<Contact>(
    `SELECT ${COLUMNS} FROM contacts ${LIVE_MATCHING} ${SORTED} LIMIT $2 OFFSET $3`,
    [pattern, pageSize, (page - 1) * pageSize],
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(*) AS total FROM contacts ${LIVE_MATCHING}`,
    [pattern],
  );
  return { items: rows, total: Number(countRows[0].total) };
}

export async function insert(input: ContactInput): Promise<Contact> {
  const { rows } = await getPool().query<Contact>(
    `INSERT INTO contacts (name, role, mobile_number, sort_order, is_listed, photo_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${COLUMNS}`,
    toValues(input),
  );
  return rows[0];
}

export async function update(id: string, input: ContactInput): Promise<Contact | null> {
  const { rows } = await getPool().query<Contact>(
    `UPDATE contacts SET name = $1, role = $2, mobile_number = $3, sort_order = $4, is_listed = $5, photo_url = $6,
       updated_at = now()
     WHERE id = $7 AND deleted_at IS NULL RETURNING ${COLUMNS}`,
    [...toValues(input), id],
  );
  return rows[0] ?? null;
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "UPDATE contacts SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL",
    [id],
  );
  return rowCount === 1;
}
