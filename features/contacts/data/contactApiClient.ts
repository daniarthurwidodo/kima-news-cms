import type { ContactInput } from "@/features/contacts/models/contact";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

export const CONTACTS_ENDPOINT = "/api/v1/admin/contacts";

export async function createContact(input: ContactInput): Promise<void> {
  await apiRequest(CONTACTS_ENDPOINT, jsonRequest("POST", input));
}

export async function updateContact(id: string, input: ContactInput): Promise<void> {
  await apiRequest(`${CONTACTS_ENDPOINT}/${id}`, jsonRequest("PUT", input));
}

export async function deleteContact(id: string): Promise<void> {
  await apiRequest(`${CONTACTS_ENDPOINT}/${id}`, { method: "DELETE" });
}
