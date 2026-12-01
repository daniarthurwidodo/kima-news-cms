import type { PersembahanInput } from "@/features/persembahan/models/persembahan";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

export const PERSEMBAHANS_ENDPOINT = "/api/v1/admin/persembahans";

export async function createPersembahan(input: PersembahanInput): Promise<void> {
  await apiRequest(PERSEMBAHANS_ENDPOINT, jsonRequest("POST", input));
}

export async function updatePersembahan(id: string, input: PersembahanInput): Promise<void> {
  await apiRequest(`${PERSEMBAHANS_ENDPOINT}/${id}`, jsonRequest("PUT", input));
}

export async function deletePersembahan(id: string): Promise<void> {
  await apiRequest(`${PERSEMBAHANS_ENDPOINT}/${id}`, { method: "DELETE" });
}
