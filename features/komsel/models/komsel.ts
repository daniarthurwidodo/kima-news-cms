import { z } from "zod";
import { ID_PATTERN, paginationSchema } from "@/shared/lib/validation";

export const MAX_CODE_LENGTH = 20;
export const MAX_NAME_LENGTH = 100;
export const MAX_LOCATION_LENGTH = 255;
export const PIC_CONTACT_NOT_FOUND_MESSAGE = "Kontak tidak ditemukan";
const PIC_REQUIRED_MESSAGE = "Pilih PIC";
const CODE_PATTERN = /^[A-Z0-9-]+$/;
const CODE_PATTERN_MESSAGE = "Kode hanya boleh huruf, angka dan tanda -";

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const komselInputSchema = z.object({
  code: requiredText(MAX_CODE_LENGTH).toUpperCase().regex(CODE_PATTERN, CODE_PATTERN_MESSAGE),
  name: requiredText(MAX_NAME_LENGTH),
  picContactId: z
    .string(PIC_REQUIRED_MESSAGE)
    .min(1, PIC_REQUIRED_MESSAGE)
    .regex(ID_PATTERN, PIC_CONTACT_NOT_FOUND_MESSAGE),
  location: requiredText(MAX_LOCATION_LENGTH),
});

export const komselListQuerySchema = paginationSchema;

export type KomselInput = z.output<typeof komselInputSchema>;
export type KomselPic = { name: string; mobileNumber: string };
/** `pic` is null when the PIC contact was deleted (or never set). */
export type PublicKomsel = { id: string; code: string; name: string; location: string; pic: KomselPic | null };
/** `picContactId` is the live PIC contact, null exactly when `pic` is. */
export type Komsel = PublicKomsel & { picContactId: string | null };
