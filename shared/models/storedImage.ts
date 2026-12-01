import { z } from "zod";

// Local uploads (next dev) are relative paths with a plain file name; Vercel Blob URLs are https.
const LOCAL_UPLOAD_PATH = /^\/uploads\/[A-Za-z0-9-]+\.[a-z]+$/;
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

function isBlobUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && hostname.endsWith(BLOB_HOST_SUFFIX);
}

// Same rule as imageStorage: Blob on Vercel, local path everywhere else.
function isStoredImageUrl(value: string): boolean {
  return process.env.VERCEL ? isBlobUrl(value) : LOCAL_UPLOAD_PATH.test(value);
}

// null = no image
export const storedImageUrlSchema = z
  .string()
  .max(2048)
  .refine(isStoredImageUrl, "Gambar harus diunggah lewat CMS")
  .nullable();
