import { describe, expect, it, vi } from "vitest";
import { findPublishedArticles } from "./articleRepository";

const queryMock = vi.fn();
vi.mock("./db", () => ({ getPool: () => ({ query: queryMock }) }));

describe("findPublishedArticles", () => {
  it("maps database rows to articles", async () => {
    queryMock.mockResolvedValue({
      rows: [{ id: "7", title: "Title", summary: "Summary", published_at: new Date("2026-12-01T09:00:00Z") }],
    });

    expect(await findPublishedArticles()).toEqual([
      { id: "7", title: "Title", summary: "Summary", publishedAt: "2026-12-01T09:00:00.000Z" },
    ]);
  });
});
