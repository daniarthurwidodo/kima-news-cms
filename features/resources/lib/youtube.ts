const SHORT_HOST = "youtu.be";
const YOUTUBE_HOSTS = new Set([SHORT_HOST, "youtube.com", "www.youtube.com", "m.youtube.com"]);
const PATH_ID_PREFIXES = new Set(["live", "shorts"]);
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

function validId(id: string | null | undefined): string | null {
  return id && VIDEO_ID_PATTERN.test(id) ? id : null;
}

function idFromPath(pathname: string): string | null {
  const [prefix, id] = pathname.split("/").filter(Boolean);
  return PATH_ID_PREFIXES.has(prefix) ? validId(id) : null;
}

// Null unless `url` is an https YouTube link whose video id can be read.
export function parseYoutubeVideoId(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;

  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;

  const fromPath = host === SHORT_HOST ? validId(parsed.pathname.split("/").filter(Boolean)[0]) : idFromPath(parsed.pathname);
  return validId(parsed.searchParams.get("v")) ?? fromPath;
}

export function youtubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
