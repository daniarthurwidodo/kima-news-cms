import { z } from "zod";
import { paginationSchema } from "@/shared/lib/validation";

export const MAX_CODE_LENGTH = 20;
export const MAX_NAME_LENGTH = 100;
export const MAX_PIC_LENGTH = 100;
export const MAX_LOCATION_LENGTH = 255;
const CODE_PATTERN = /^[A-Z0-9-]+$/;
const CODE_PATTERN_MESSAGE = "Kode hanya boleh huruf, angka dan tanda -";

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const komselInputSchema = z.object({
  code: requiredText(MAX_CODE_LENGTH).toUpperCase().regex(CODE_PATTERN, CODE_PATTERN_MESSAGE),
  name: requiredText(MAX_NAME_LENGTH),
  pic: requiredText(MAX_PIC_LENGTH),
  location: requiredText(MAX_LOCATION_LENGTH),
});

export const komselListQuerySchema = paginationSchema;

export type KomselInput = z.output<typeof komselInputSchema>;
export type Komsel = KomselInput & { id: string };
