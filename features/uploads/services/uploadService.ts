import { randomUUID } from "node:crypto";
import { saveImage } from "@/features/uploads/data/imageStorage";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/features/uploads/models/upload";
import { ValidationError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";

const MISSING_FILE_MESSAGE = "Pilih file gambar";
const TOO_LARGE_MESSAGE = "Ukuran gambar maksimal 2 MB";
const WRONG_TYPE_MESSAGE = "Gambar harus JPEG, PNG, atau WebP";

const rejectFile = (message: string) => new ValidationError(message, { file: message });

export async function storeImage(file: unknown): Promise<{ url: string }> {
  if (!(file instanceof File) || file.size === 0) throw rejectFile(MISSING_FILE_MESSAGE);
  if (file.size > MAX_IMAGE_BYTES) throw rejectFile(TOO_LARGE_MESSAGE);

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = IMAGE_TYPES.find((candidate) => candidate.matches(bytes));
  if (!type) throw rejectFile(WRONG_TYPE_MESSAGE);

  const url = await saveImage(`${randomUUID()}.${type.extension}`, bytes, type.contentType);
  logger.info({ bytes: bytes.length, contentType: type.contentType }, "Image stored");
  return { url };
}
