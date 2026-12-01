import type { AdminChurchProfile, ChurchProfileInput } from "@/features/churchProfile/models/churchProfile";
import { apiRequest, jsonRequest } from "@/shared/data/apiClient";

const CHURCH_PROFILE_ENDPOINT = "/api/v1/admin/church-profile";
const EMPTY_RESPONSE_MESSAGE = "Respons server kosong";

function requireBody(body: { data: AdminChurchProfile } | null): AdminChurchProfile {
  if (!body) throw new Error(EMPTY_RESPONSE_MESSAGE);
  return body.data;
}

export async function fetchChurchProfile(): Promise<AdminChurchProfile> {
  return requireBody(await apiRequest<AdminChurchProfile>(CHURCH_PROFILE_ENDPOINT));
}

export async function saveChurchProfile(input: ChurchProfileInput): Promise<AdminChurchProfile> {
  return requireBody(await apiRequest<AdminChurchProfile>(CHURCH_PROFILE_ENDPOINT, jsonRequest("PUT", input)));
}
