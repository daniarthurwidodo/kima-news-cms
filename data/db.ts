import { Pool } from "pg";

let pool: Pool | null = null;

// Lazy so `next build` works without DATABASE_URL; fails loudly on first query instead.
export function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  pool = new Pool({ connectionString });
  return pool;
}
