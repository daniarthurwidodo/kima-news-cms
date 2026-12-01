import { apiRequest } from "./apiClient";

const UPLOADS_ENDPOINT = "/api/v1/admin/uploads";

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.set("file", file);
  const body = await apiRequest<{ url: string }>(UPLOADS_ENDPOINT, { method: "POST", body: form });
  if (!body) throw new Error("Respons server kosong");
  return body.data.url;
}
