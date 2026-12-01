import { Article } from "@/models/article";
import { getPool } from "./db";

type ArticleRow = {
  id: string;
  title: string;
  summary: string;
  published_at: string | Date;
};

function toArticle(row: ArticleRow): Article {
  return {
    id: String(row.id),
    title: row.title,
    summary: row.summary,
    publishedAt: new Date(row.published_at).toISOString(),
  };
}

export async function findPublishedArticles(): Promise<Article[]> {
  const { rows } = await getPool().query<ArticleRow>(`
    SELECT id, title, summary, published_at
    FROM articles
    WHERE deleted_at IS NULL
    ORDER BY published_at DESC
  `);
  return rows.map(toArticle);
}
