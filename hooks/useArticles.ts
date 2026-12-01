import { useEffect, useState } from "react";
import { fetchArticles } from "@/data/articlesApiClient";
import { Article } from "@/models/article";

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadArticles() {
      try {
        setArticles(await fetchArticles());
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Failed to load articles");
      } finally {
        setIsLoading(false);
      }
    }
    loadArticles();
  }, []);

  return { articles, isLoading, errorMessage };
}
