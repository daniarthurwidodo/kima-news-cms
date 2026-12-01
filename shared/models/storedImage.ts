import { z } from "zod";

// Local uploads (next dev) are relative paths with a plain file name; Vercel Blob URLs are https.
const LOCAL_UPLOAD_PATH = /^\/uploads\/[A-Za-z0-9-]+\.[a-z]+$/;
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

function isStoredImageUrl(value: string): boolean {
  if (LOCAL_UPLOAD_PATH.test(value)) return true;
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && hostname.endsWith(BLOB_HOST_SUFFIX);
}

// null = no image
export const storedImageUrlSchema = z
  .string()
  .max(2048)
  .refine(isStoredImageUrl, "Gambar harus diunggah lewat CMS")
  .nullable();
