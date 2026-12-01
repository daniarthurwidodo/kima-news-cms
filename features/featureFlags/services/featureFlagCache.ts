import type { FeatureFlagMap } from "@/features/featureFlags/models/featureFlag";

export const FLAG_CACHE_TTL_MS = 30_000;

// ponytail: per-instance cache; move to a shared cache only if 30 s staleness becomes a problem
let entry: { flags: FeatureFlagMap; expiresAt: number } | null = null;
let generation = 0;

export function clearFlagCache(): void {
  entry = null;
  generation += 1;
}

export async function readThroughCache(load: () => Promise<FeatureFlagMap>): Promise<FeatureFlagMap> {
  if (entry && Date.now() < entry.expiresAt) return entry.flags;

  const startedIn = generation;
  const flags = await load();
  // A toggle during the load makes this result stale, so it is not kept.
  if (startedIn === generation) entry = { flags, expiresAt: Date.now() + FLAG_CACHE_TTL_MS };
  return flags;
}
