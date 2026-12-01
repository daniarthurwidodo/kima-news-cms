import { z } from "zod";
import { ID_PATTERN } from "@/shared/lib/validation";

export const MAX_JENIS_LENGTH = 100;
export const MAX_BANK_NAME_LENGTH = 50;
export const MAX_ACCOUNT_HOLDER_LENGTH = 100;
export const MIN_SORT_ORDER = 0;
export const MAX_SORT_ORDER = 999;
export const DEFAULT_SORT_ORDER = 0;

const ACCOUNT_NUMBER_SEPARATORS = /[\s-]/g;
const ACCOUNT_NUMBER_PATTERN = /^\d{6,20}$/;
const ACCOUNT_NUMBER_MESSAGE = "Nomor rekening harus 6–20 angka";
export const PIC_CONTACT_NOT_FOUND_MESSAGE = "Kontak tidak ditemukan";
const PIC_REQUIRED_MESSAGE = "Pilih PIC";
const SORT_ORDER_MESSAGE = `Urutan harus angka ${MIN_SORT_ORDER}–${MAX_SORT_ORDER}`;

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

const accountNumberSchema = z
  .string()
  .transform((value) => value.replace(ACCOUNT_NUMBER_SEPARATORS, ""))
  .pipe(z.string().regex(ACCOUNT_NUMBER_PATTERN, ACCOUNT_NUMBER_MESSAGE));

// abort keeps an empty pick to one message instead of also reporting "not found".
const picContactIdSchema = z
  .string(PIC_CONTACT_NOT_FOUND_MESSAGE)
  .min(1, { message: PIC_REQUIRED_MESSAGE, abort: true })
  .regex(ID_PATTERN, PIC_CONTACT_NOT_FOUND_MESSAGE);

export const persembahanInputSchema = z.object({
  jenis: requiredText(MAX_JENIS_LENGTH),
  picContactId: picContactIdSchema,
  accountNumber: accountNumberSchema,
  bankName: requiredText(MAX_BANK_NAME_LENGTH),
  accountHolder: requiredText(MAX_ACCOUNT_HOLDER_LENGTH),
  sortOrder: z
    .number(SORT_ORDER_MESSAGE)
    .int(SORT_ORDER_MESSAGE)
    .min(MIN_SORT_ORDER, SORT_ORDER_MESSAGE)
    .max(MAX_SORT_ORDER, SORT_ORDER_MESSAGE)
    .default(DEFAULT_SORT_ORDER),
});

export type PersembahanInput = z.output<typeof persembahanInputSchema>;
export type PersembahanPic = { name: string; mobileNumber: string };
/** `pic` is null when the PIC contact was deleted, or for a row saved before the PIC became a contact. */
export type PublicPersembahan = Omit<PersembahanInput, "picContactId"> & { id: string; pic: PersembahanPic | null };
/** `picContactId` is null whenever `pic` is, so the form asks for a new PIC. */
export type Persembahan = PublicPersembahan & { picContactId: string | null };
