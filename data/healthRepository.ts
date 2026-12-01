import { getPool } from "./db";

export async function pingDatabase(): Promise<void> {
  await getPool().query("SELECT 1");
}
