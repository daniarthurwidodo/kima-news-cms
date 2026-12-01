import { findAllFlags, updateFlagEnabled } from "@/features/featureFlags/data/featureFlagRepository";
import {
  FEATURE_FLAG,
  FeatureFlag,
  FeatureFlagKey,
  FeatureFlagMap,
  updateFlagSchema,
} from "@/features/featureFlags/models/featureFlag";
import { FeatureDisabledError, NotFoundError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { parseOrThrow } from "@/shared/lib/validation";
import { clearFlagCache, readThroughCache } from "./featureFlagCache";

export { clearFlagCache };

async function loadFlagMap(): Promise<FeatureFlagMap> {
  const stored = new Map((await findAllFlags()).map((flag) => [flag.key, flag.isEnabled]));
  // A key without a row stays on, matching the client's fail-open default.
  const entries = Object.values(FEATURE_FLAG).map((key) => [key, stored.get(key) ?? true]);
  return Object.fromEntries(entries) as FeatureFlagMap;
}

export function getPublicFlags(): Promise<FeatureFlagMap> {
  return readThroughCache(loadFlagMap);
}

export async function assertFeatureEnabled(key: FeatureFlagKey): Promise<void> {
  const flags = await getPublicFlags();
  if (!flags[key]) throw new FeatureDisabledError();
}

export function listFlags(): Promise<FeatureFlag[]> {
  return findAllFlags();
}

export async function setFlag(key: string, input: unknown, adminUserId: string): Promise<FeatureFlag> {
  const { isEnabled } = parseOrThrow(updateFlagSchema, input);
  if (!(await updateFlagEnabled({ key, isEnabled, adminUserId }))) throw new NotFoundError();

  clearFlagCache();
  logger.info({ flag: key, isEnabled, adminUserId }, "Feature flag changed");
  const updated = (await findAllFlags()).find((flag) => flag.key === key);
  if (!updated) throw new NotFoundError();
  return updated;
}
