import { Article } from "@/models/article";
import styles from "./ArticleCard.module.css";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>{article.title}</h2>
      <p>{article.summary}</p>
      <time className={styles.date} dateTime={article.publishedAt}>
        {new Date(article.publishedAt).toLocaleString()}
      </time>
    </article>
  );
}
