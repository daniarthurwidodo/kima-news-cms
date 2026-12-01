export type Queryable = { query(sql: string, values?: unknown[]): Promise<{ rows: unknown[] }> };
export type TransactionPool = Queryable & { connect(): Promise<Queryable & { release(): void }> };

export async function inTransaction<Result>(
  pool: TransactionPool,
  work: (client: Queryable) => Promise<Result>,
): Promise<Result> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
