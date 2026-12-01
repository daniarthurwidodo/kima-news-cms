import type { KomselInput } from "@/features/komsel/models/komsel";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

export const KOMSELS_ENDPOINT = "/api/v1/admin/komsels";

export async function createKomsel(input: KomselInput): Promise<void> {
  await apiRequest(KOMSELS_ENDPOINT, jsonRequest("POST", input));
}

export async function updateKomsel(id: string, input: KomselInput): Promise<void> {
  await apiRequest(`${KOMSELS_ENDPOINT}/${id}`, jsonRequest("PUT", input));
}

export async function deleteKomsel(id: string): Promise<void> {
  await apiRequest(`${KOMSELS_ENDPOINT}/${id}`, { method: "DELETE" });
}
