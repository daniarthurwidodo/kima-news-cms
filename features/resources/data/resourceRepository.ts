import { youtubeThumbnailUrl, parseYoutubeVideoId } from "@/features/resources/lib/youtube";
import type { Resource, ResourceInput, ResourceType } from "@/features/resources/models/resource";
import { containsPattern } from "@/shared/data/search";
import { getPool } from "@/shared/data/db";
import type { Queryable } from "@/shared/data/transaction";

const DATE_AS_TEXT = "to_char(resources.tanggal, 'YYYY-MM-DD')";
const COLUMNS = `resources.id, types.code AS type, resources.judul, ${DATE_AS_TEXT} AS tanggal,
  resources.youtube_url AS "youtubeUrl", resources.youtube_video_id AS "youtubeVideoId"`;
const joinedFrom = (source: string) =>
  `FROM ${source} AS resources JOIN resource_types AS types ON types.id = resources.resource_type_id`;
const TYPE_ID_BY_CODE = "(SELECT id FROM resource_types WHERE code = $1 AND deleted_at IS NULL)";
const LIVE_ONE_TYPE = "WHERE resources.deleted_at IS NULL AND types.code = $1 AND ($2::text IS NULL OR resources.judul ILIKE $2)";

type ResourceRow = Omit<Resource, "thumbnailUrl"> & { youtubeVideoId: string };
type PageQuery = { type: ResourceType; search?: string; page: number; pageSize: number };

function toResource({ youtubeVideoId, ...row }: ResourceRow): Resource {
  return { ...row, thumbnailUrl: youtubeThumbnailUrl(youtubeVideoId) };
}

function videoIdOf(url: string): string {
  const videoId = parseYoutubeVideoId(url);
  if (!videoId) throw new Error("youtubeUrl is not a YouTube video link");
  return videoId;
}

async function selectOne(client: Queryable, sql: string, values: unknown[]): Promise<Resource | null> {
  const { rows } = await client.query(sql, values);
  const row = rows[0] as ResourceRow | undefined;
  return row ? toResource(row) : null;
}

const toValues = (input: ResourceInput) => [input.type, input.judul, input.tanggal, input.youtubeUrl, videoIdOf(input.youtubeUrl)];

export async function findPage({ type, search, page, pageSize }: PageQuery): Promise<{ items: Resource[]; total: number }> {
  const pattern = search ? containsPattern(search) : null;
  const values = [type, pattern, pageSize, (page - 1) * pageSize];

  const { rows } = await getPool().query<ResourceRow>(
    `SELECT ${COLUMNS} ${joinedFrom("resources")} ${LIVE_ONE_TYPE}
     ORDER BY resources.tanggal DESC, resources.id DESC LIMIT $3 OFFSET $4`,
    values,
  );
  const { rows: countRows } = await getPool().query<{ total: string }>(
    `SELECT COUNT(*) AS total ${joinedFrom("resources")} ${LIVE_ONE_TYPE}`,
    [type, pattern],
  );
  return { items: rows.map(toResource), total: Number(countRows[0].total) };
}

export function insert(input: ResourceInput): Promise<Resource | null> {
  const sql = `WITH inserted AS (
      INSERT INTO resources (resource_type_id, judul, tanggal, youtube_url, youtube_video_id)
      VALUES (${TYPE_ID_BY_CODE}, $2, $3, $4, $5) RETURNING *
    ) SELECT ${COLUMNS} ${joinedFrom("inserted")}`;
  return selectOne(getPool(), sql, toValues(input));
}

export function update(id: string, input: ResourceInput): Promise<Resource | null> {
  const sql = `WITH updated AS (
      UPDATE resources
      SET resource_type_id = ${TYPE_ID_BY_CODE},
          judul = $2, tanggal = $3, youtube_url = $4, youtube_video_id = $5, updated_at = now()
      WHERE id = $6 AND deleted_at IS NULL RETURNING *
    ) SELECT ${COLUMNS} ${joinedFrom("updated")}`;
  return selectOne(getPool(), sql, [...toValues(input), id]);
}

export async function softDelete(id: string): Promise<boolean> {
  const { rowCount } = await getPool().query(
    "UPDATE resources SET deleted_at = now(), updated_at = now() WHERE id = $1 AND deleted_at IS NULL",
    [id],
  );
  return rowCount === 1;
}
