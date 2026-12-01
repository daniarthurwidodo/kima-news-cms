import { getPool } from "@/shared/data/db";

export type SessionAdmin = { id: string; email: string };
type NewSession = { tokenHash: string; adminUserId: string; expiresAt: Date };

export async function insertSession({ tokenHash, adminUserId, expiresAt }: NewSession): Promise<void> {
  await getPool().query(
    "INSERT INTO admin_sessions (token_hash, admin_user_id, expires_at) VALUES ($1, $2, $3)",
    [tokenHash, adminUserId, expiresAt],
  );
}

export async function findActiveByTokenHash(tokenHash: string): Promise<SessionAdmin | null> {
  const { rows } = await getPool().query<SessionAdmin>(
    `SELECT users.id, users.email
     FROM admin_sessions AS sessions
     JOIN admin_users AS users ON users.id = sessions.admin_user_id AND users.deleted_at IS NULL
     WHERE sessions.token_hash = $1 AND sessions.deleted_at IS NULL AND sessions.expires_at > now()`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function softDeleteByTokenHash(tokenHash: string): Promise<void> {
  await getPool().query(
    `UPDATE admin_sessions SET deleted_at = now(), updated_at = now()
     WHERE token_hash = $1 AND deleted_at IS NULL`,
    [tokenHash],
  );
}
