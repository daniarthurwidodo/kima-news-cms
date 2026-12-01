import { findProfile, updateProfile } from "@/features/churchProfile/data/churchProfileRepository";
import {
  AdminChurchProfile,
  ChurchProfile,
  churchProfileInputSchema,
} from "@/features/churchProfile/models/churchProfile";
import { logger } from "@/shared/lib/logger";
import { parseOrThrow } from "@/shared/lib/validation";

// Not an AppError on purpose: handleRoute logs it and answers 500.
const MISSING_ROW_MESSAGE = "The church_profiles row is missing; run db:migrate";

function requireRow(profile: AdminChurchProfile | null): AdminChurchProfile {
  if (!profile) throw new Error(MISSING_ROW_MESSAGE);
  return profile;
}

export async function getAdminChurchProfile(): Promise<AdminChurchProfile> {
  return requireRow(await findProfile());
}

export async function getPublicChurchProfile(): Promise<ChurchProfile> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- picked out only to leave it off the public body
  const { updatedAt, ...profile } = await getAdminChurchProfile();
  return profile;
}

export async function updateChurchProfile(input: unknown): Promise<AdminChurchProfile> {
  const updated = requireRow(await updateProfile(parseOrThrow(churchProfileInputSchema, input)));
  logger.info("Church profile updated");
  return updated;
}
