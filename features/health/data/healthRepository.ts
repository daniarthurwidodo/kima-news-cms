import { getPool } from "@/shared/data/db";

export async function pingDatabase(): Promise<void> {
  await getPool().query("SELECT 1");
}
