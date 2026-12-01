import type { ResourceInput } from "@/features/resources/models/resource";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

export const RESOURCES_ENDPOINT = "/api/v1/admin/resources";

export async function createResource(input: ResourceInput): Promise<void> {
  await apiRequest(RESOURCES_ENDPOINT, jsonRequest("POST", input));
}

export async function updateResource(id: string, input: ResourceInput): Promise<void> {
  await apiRequest(`${RESOURCES_ENDPOINT}/${id}`, jsonRequest("PUT", input));
}

export async function deleteResource(id: string): Promise<void> {
  await apiRequest(`${RESOURCES_ENDPOINT}/${id}`, { method: "DELETE" });
}
