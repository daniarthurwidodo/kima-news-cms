import { getPool } from "@/shared/data/db";

export type AdminUser = { id: string; email: string; passwordHash: string };

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  const { rows } = await getPool().query<AdminUser>(
    `SELECT id, email, password_hash AS "passwordHash"
     FROM admin_users
     WHERE email = $1 AND deleted_at IS NULL`,
    [email],
  );
  return rows[0] ?? null;
}

export async function insertAdmin({ email, passwordHash }: Omit<AdminUser, "id">): Promise<void> {
  await getPool().query("INSERT INTO admin_users (email, password_hash) VALUES ($1, $2)", [email, passwordHash]);
}
