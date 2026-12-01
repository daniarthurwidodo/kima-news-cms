import { getPool } from "@/shared/data/db";
import { inTransaction, Queryable } from "@/shared/data/transaction";

// Serialises attempts per email so parallel requests cannot slip past the limit.
export function withEmailLock<Result>(email: string, work: (client: Queryable) => Promise<Result>): Promise<Result> {
  return inTransaction(getPool(), async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [email]);
    return work(client);
  });
}

export async function findRecentAttemptTimes(client: Queryable, email: string, windowMinutes: number): Promise<Date[]> {
  const { rows } = await client.query(
    `SELECT created_at FROM login_attempts
     WHERE email = $1 AND deleted_at IS NULL AND created_at > now() - make_interval(mins => $2)
     ORDER BY created_at`,
    [email, windowMinutes],
  );
  return (rows as { created_at: Date }[]).map((row) => row.created_at);
}

export async function insertAttempt(client: Queryable, email: string): Promise<string> {
  const { rows } = await client.query("INSERT INTO login_attempts (email) VALUES ($1) RETURNING id", [email]);
  return (rows as { id: string }[])[0].id;
}

export async function deleteAttempt(attemptId: string): Promise<void> {
  await getPool().query("UPDATE login_attempts SET deleted_at = now(), updated_at = now() WHERE id = $1", [attemptId]);
}
