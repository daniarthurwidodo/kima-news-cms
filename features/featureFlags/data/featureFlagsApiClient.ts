import type { FeatureFlag } from "@/features/featureFlags/models/featureFlag";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

const FLAGS_ENDPOINT = "/api/v1/admin/feature-flags";

export async function fetchAdminFlags(): Promise<FeatureFlag[]> {
  const body = await apiRequest<FeatureFlag[]>(FLAGS_ENDPOINT);
  return body?.data ?? [];
}

export async function updateAdminFlag(key: string, isEnabled: boolean): Promise<FeatureFlag> {
  const path = `${FLAGS_ENDPOINT}/${encodeURIComponent(key)}`;
  const body = await apiRequest<FeatureFlag>(path, jsonRequest("PATCH", { isEnabled }));
  if (!body) throw new Error("Respons server kosong");
  return body.data;
}
