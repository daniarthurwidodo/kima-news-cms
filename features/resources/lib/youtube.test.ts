import { describe, expect, it } from "vitest";
import { parseYoutubeVideoId, youtubeThumbnailUrl } from "./youtube";

const ID = "abc123XYZ_-";

describe("youtube", () => {
  it.each([
    `https://youtu.be/${ID}`,
    `https://www.youtube.com/watch?v=${ID}&t=10`,
    `https://youtube.com/live/${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
  ])("reads the video id from %s", (url) => {
    expect(parseYoutubeVideoId(url)).toBe(ID);
  });

  it.each([
    "https://vimeo.com/1",
    `http://youtube.com/watch?v=${ID}`,
    "https://youtube.com/watch?v=terlalu-pendek",
    "https://youtube.com/channel/UC123",
    `https://example.com/watch?v=${ID}`,
    "bukan url",
  ])("rejects %s", (url) => {
    expect(parseYoutubeVideoId(url)).toBeNull();
  });

  it("builds the thumbnail url", () => {
    expect(youtubeThumbnailUrl(ID)).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
  });
});
