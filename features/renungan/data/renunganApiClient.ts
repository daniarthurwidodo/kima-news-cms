import type { Renungan, RenunganInput } from "@/features/renungan/models/renungan";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

const ENDPOINT = "/api/v1/admin/renungan";

export async function fetchMonth(month: string): Promise<Renungan[]> {
  const body = await apiRequest<Renungan[]>(`${ENDPOINT}?month=${encodeURIComponent(month)}`);
  return body?.data ?? [];
}

export async function createRenungan(input: RenunganInput): Promise<void> {
  await apiRequest(ENDPOINT, jsonRequest("POST", input));
}

export async function updateRenungan(id: string, input: RenunganInput): Promise<void> {
  await apiRequest(`${ENDPOINT}/${id}`, jsonRequest("PUT", input));
}

export async function deleteRenungan(id: string): Promise<void> {
  await apiRequest(`${ENDPOINT}/${id}`, { method: "DELETE" });
}
