import type { AdminChurchProfile, ChurchProfileInput } from "@/features/churchProfile/models/churchProfile";
import { getPool } from "@/shared/data/db";

type ChurchProfileRow = Omit<AdminChurchProfile, "updatedAt"> & { updatedAt: Date };

const COLUMNS = `name, logo_url AS "logoUrl", address, maps_url AS "mapsUrl", youtube_url AS "youtubeUrl",
  instagram_url AS "instagramUrl", facebook_url AS "facebookUrl", website_url AS "websiteUrl",
  whatsapp_number AS "whatsappNumber", updated_at AS "updatedAt"`;
// The table holds one profile, seeded by migration 011.
const SINGLE_LIVE_ROW = "WHERE deleted_at IS NULL ORDER BY id LIMIT 1";

const toValues = (input: ChurchProfileInput) => [
  input.name, input.logoUrl, input.address, input.mapsUrl, input.youtubeUrl,
  input.instagramUrl, input.facebookUrl, input.websiteUrl, input.whatsappNumber,
];

function toProfile(row: ChurchProfileRow | undefined): AdminChurchProfile | null {
  return row ? { ...row, updatedAt: row.updatedAt.toISOString() } : null;
}

export async function findProfile(): Promise<AdminChurchProfile | null> {
  const { rows } = await getPool().query<ChurchProfileRow>(`SELECT ${COLUMNS} FROM church_profiles ${SINGLE_LIVE_ROW}`);
  return toProfile(rows[0]);
}

export async function updateProfile(input: ChurchProfileInput): Promise<AdminChurchProfile | null> {
  const { rows } = await getPool().query<ChurchProfileRow>(
    `UPDATE church_profiles
     SET name = $1, logo_url = $2, address = $3, maps_url = $4, youtube_url = $5,
         instagram_url = $6, facebook_url = $7, website_url = $8, whatsapp_number = $9, updated_at = now()
     WHERE id = (SELECT id FROM church_profiles ${SINGLE_LIVE_ROW})
     RETURNING ${COLUMNS}`,
    toValues(input),
  );
  return toProfile(rows[0]);
}
