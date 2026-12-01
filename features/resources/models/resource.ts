import { z } from "zod";
import { parseYoutubeVideoId } from "@/features/resources/lib/youtube";
import { paginationSchema } from "@/shared/lib/validation";

export const RESOURCE_TYPE = { WARTA: "warta", KOTBAH: "kotbah" } as const;
export type ResourceType = (typeof RESOURCE_TYPE)[keyof typeof RESOURCE_TYPE];

const RESOURCE_TYPES = [RESOURCE_TYPE.WARTA, RESOURCE_TYPE.KOTBAH] as const;
export const MAX_JUDUL_LENGTH = 200;
export const MAX_URL_LENGTH = 2048;
const YOUTUBE_MESSAGE = "Link harus video YouTube";

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const resourceInputSchema = z.object({
  type: z.enum(RESOURCE_TYPES, `Tipe harus ${RESOURCE_TYPES.join(" atau ")}`),
  judul: requiredText(MAX_JUDUL_LENGTH),
  tanggal: z.iso.date("Tanggal harus berformat YYYY-MM-DD"),
  youtubeUrl: z
    .string()
    .trim()
    .min(1, "Wajib diisi")
    .max(MAX_URL_LENGTH, `Maksimal ${MAX_URL_LENGTH} karakter`)
    .refine((url) => parseYoutubeVideoId(url) !== null, YOUTUBE_MESSAGE),
});

export const resourceListQuerySchema = paginationSchema.extend({ type: z.enum(RESOURCE_TYPES, "Tipe wajib diisi") });

export type ResourceInput = z.output<typeof resourceInputSchema>;
export type Resource = {
  id: string;
  type: ResourceType;
  judul: string;
  tanggal: string;
  youtubeUrl: string;
  thumbnailUrl: string;
};
