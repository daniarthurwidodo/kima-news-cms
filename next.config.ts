import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // pino logs requests (docs/specs/10-logging.md). Next's dev request line would duplicate it with query strings.
  logging: { incomingRequests: false },
  experimental: {
    // The admin session gate holds pages back until the session is known, so only
    // segments that export `instant` are checked for instant navigation.
    instantInsights: { validationLevel: "manual-warning" },
  },
};

export default nextConfig;
