import type { PrayerRequest, PrayerStatus } from "@/features/prayerRequests/models/prayerRequest";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

export const PRAYER_REQUESTS_ENDPOINT = "/api/v1/admin/prayer-requests";

const itemPath = (id: string) => `${PRAYER_REQUESTS_ENDPOINT}/${encodeURIComponent(id)}`;

export async function updatePrayerRequestStatus(id: string, status: PrayerStatus): Promise<PrayerRequest> {
  const body = await apiRequest<PrayerRequest>(itemPath(id), jsonRequest("PATCH", { status }));
  if (!body) throw new Error("Respons server kosong");
  return body.data;
}

export async function removePrayerRequest(id: string): Promise<void> {
  await apiRequest(itemPath(id), { method: "DELETE" });
}
