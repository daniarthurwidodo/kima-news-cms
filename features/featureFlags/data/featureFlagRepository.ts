import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";
import { getPool } from "@/shared/data/db";

type FeatureFlagRow = Omit<FeatureFlag, "updatedAt"> & { updatedAt: Date };
type FlagUpdate = { key: string; isEnabled: boolean; adminUserId: string };

export async function findAllFlags(): Promise<FeatureFlag[]> {
  const { rows } = await getPool().query<FeatureFlagRow>(
    `SELECT flags.key, flags.label, flags.description, flags.is_enabled AS "isEnabled",
            flags.updated_at AS "updatedAt", users.email AS "updatedBy"
     FROM feature_flags AS flags
     LEFT JOIN admin_users AS users ON users.id = flags.updated_by_admin_user_id
     WHERE flags.deleted_at IS NULL
     ORDER BY flags.id`,
  );
  return rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() }));
}

export async function updateFlagEnabled({ key, isEnabled, adminUserId }: FlagUpdate): Promise<boolean> {
  const { rowCount } = await getPool().query(
    `UPDATE feature_flags
     SET is_enabled = $2, updated_by_admin_user_id = $3, updated_at = now()
     WHERE key = $1 AND deleted_at IS NULL`,
    [key, isEnabled, adminUserId],
  );
  return rowCount === 1;
}
