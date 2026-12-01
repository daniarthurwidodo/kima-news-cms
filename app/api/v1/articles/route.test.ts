import { describe, expect, it, vi } from "vitest";
import { listArticles } from "@/services/articleService";
import { GET } from "./route";

vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("@/services/articleService", () => ({ listArticles: vi.fn() }));
vi.mock("@/lib/logger", () => ({ logger: { error: vi.fn() } }));

const ARTICLE = {
  id: "1",
  title: "Kima News launches",
  summary: "First headline.",
  publishedAt: "2026-12-01T09:00:00.000Z",
};

describe("GET /api/v1/articles", () => {
  it("returns articles from the service", async () => {
    vi.mocked(listArticles).mockResolvedValue([ARTICLE]);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ articles: [ARTICLE] });
  });

  it("returns 500 without leaking the error when the service fails", async () => {
    vi.mocked(listArticles).mockRejectedValue(new Error("password authentication failed"));
    const response = await GET();
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Failed to load articles" });
  });
});
