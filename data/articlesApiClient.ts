import { Article } from "@/models/article";

const ARTICLES_ENDPOINT = "/api/v1/articles";

export async function fetchArticles(): Promise<Article[]> {
  const response = await fetch(ARTICLES_ENDPOINT);
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${ARTICLES_ENDPOINT}`);

  const body = await response.json();
  if (!Array.isArray(body?.articles)) throw new Error("Unexpected articles response shape");
  return body.articles;
}
