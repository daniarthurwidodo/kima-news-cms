import { connection } from "next/server";
import { logger } from "@/lib/logger";
import { listArticles } from "@/services/articleService";

const HTTP_INTERNAL_SERVER_ERROR = 500;

export async function GET() {
  await connection();
  try {
    return Response.json({ articles: await listArticles() });
  } catch (error) {
    logger.error("Failed to list articles", { error: String(error) });
    return Response.json({ error: "Failed to load articles" }, { status: HTTP_INTERNAL_SERVER_ERROR });
  }
}
