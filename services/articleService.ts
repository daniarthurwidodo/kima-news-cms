import { findPublishedArticles } from "@/data/articleRepository";
import { Article } from "@/models/article";

export async function listArticles(): Promise<Article[]> {
  return findPublishedArticles();
}
