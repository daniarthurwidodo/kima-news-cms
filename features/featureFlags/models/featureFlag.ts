import { z } from "zod";

// Keys must match the rows in feature_flags and FEATURE_FLAG in kima-news-client.
export const FEATURE_FLAG = {
  RENUNGAN: "renungan",
  PRAYER_REQUEST: "prayer_request",
  KOMSEL: "komsel",
  PERSEMBAHAN: "persembahan",
  RESOURCES: "resources",
  CONTACTS: "contacts",
} as const;

export type FeatureFlagKey = (typeof FEATURE_FLAG)[keyof typeof FEATURE_FLAG];
export type FeatureFlagMap = Record<FeatureFlagKey, boolean>;

export type FeatureFlag = {
  key: string;
  label: string;
  description: string;
  isEnabled: boolean;
  updatedAt: string;
  updatedBy: string | null;
};

export const updateFlagSchema = z.object({ isEnabled: z.boolean("isEnabled harus true atau false") });
