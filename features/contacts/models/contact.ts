import { z } from "zod";
import { phoneSchema } from "@/shared/lib/phone";

export const MAX_NAME_LENGTH = 100;
export const MAX_ROLE_LENGTH = 100;
export const MIN_SORT_ORDER = 0;
export const MAX_SORT_ORDER = 999;
export const DEFAULT_SORT_ORDER = 0;
export const SORT_ORDER_MESSAGE = `Urutan harus angka bulat ${MIN_SORT_ORDER}–${MAX_SORT_ORDER}`;

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const contactInputSchema = z.object({
  name: requiredText(MAX_NAME_LENGTH),
  role: requiredText(MAX_ROLE_LENGTH),
  mobileNumber: phoneSchema,
  sortOrder: z
    .number(SORT_ORDER_MESSAGE)
    .int(SORT_ORDER_MESSAGE)
    .min(MIN_SORT_ORDER, SORT_ORDER_MESSAGE)
    .max(MAX_SORT_ORDER, SORT_ORDER_MESSAGE)
    .default(DEFAULT_SORT_ORDER),
});

export type ContactInput = z.output<typeof contactInputSchema>;
export type Contact = ContactInput & { id: string };
