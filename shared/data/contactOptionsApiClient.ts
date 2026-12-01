import type { ContactOption } from "@/shared/models/contactOption";
import { apiRequest } from "./apiClient";

const CONTACT_OPTIONS_ENDPOINT = "/api/v1/admin/contacts/options";

export async function fetchContactOptions(): Promise<ContactOption[]> {
  const body = await apiRequest<ContactOption[]>(CONTACT_OPTIONS_ENDPOINT);
  if (!body) throw new Error("Respons server kosong");
  return body.data;
}
