"use client";

import { ArticleCard } from "@/components/ArticleCard";
import { useArticles } from "@/hooks/useArticles";
import styles from "./ArticleListScreen.module.css";

export function ArticleListScreen() {
  const { articles, isLoading, errorMessage } = useArticles();

  return (
    <main className={styles.container}>
      <h1>Kima News CMS</h1>
      {isLoading && <p>Loading…</p>}
      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
      {!isLoading && !errorMessage && articles.length === 0 && <p>No articles yet.</p>}
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </main>
  );
}
