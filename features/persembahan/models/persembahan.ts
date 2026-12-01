import { z } from "zod";
import { phoneSchema } from "@/shared/lib/phone";

export const MAX_JENIS_LENGTH = 100;
export const MAX_PIC_LENGTH = 100;
export const MAX_BANK_NAME_LENGTH = 50;
export const MAX_ACCOUNT_HOLDER_LENGTH = 100;
export const MIN_SORT_ORDER = 0;
export const MAX_SORT_ORDER = 999;
export const DEFAULT_SORT_ORDER = 0;

const ACCOUNT_NUMBER_SEPARATORS = /[\s-]/g;
const ACCOUNT_NUMBER_PATTERN = /^\d{6,20}$/;
const ACCOUNT_NUMBER_MESSAGE = "Nomor rekening harus 6–20 angka";
const SORT_ORDER_MESSAGE = `Urutan harus angka ${MIN_SORT_ORDER}–${MAX_SORT_ORDER}`;

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

const accountNumberSchema = z
  .string()
  .transform((value) => value.replace(ACCOUNT_NUMBER_SEPARATORS, ""))
  .pipe(z.string().regex(ACCOUNT_NUMBER_PATTERN, ACCOUNT_NUMBER_MESSAGE));

export const persembahanInputSchema = z.object({
  jenis: requiredText(MAX_JENIS_LENGTH),
  pic: requiredText(MAX_PIC_LENGTH),
  picPhone: phoneSchema,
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
export type Persembahan = PersembahanInput & { id: string };
