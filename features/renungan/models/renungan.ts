import { z } from "zod";
import { storedImageUrlSchema } from "@/shared/models/storedImage";

export const MAX_JUDUL_LENGTH = 200;
export const MAX_AYAT_LENGTH = 100;
export const MAX_ISI_AYAT_LENGTH = 2000;
export const MAX_DESKRIPSI_LENGTH = 10000;

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const requiredText = (maxLength: number) =>
  z.string().trim().min(1, "Wajib diisi").max(maxLength, `Maksimal ${maxLength} karakter`);

export const dateSchema = z.iso.date("Tanggal harus berformat YYYY-MM-DD");
export const monthSchema = z.string("Bulan wajib diisi").regex(MONTH_PATTERN, "Bulan harus berformat YYYY-MM");

export const renunganInputSchema = z.object({
  date: dateSchema,
  judul: requiredText(MAX_JUDUL_LENGTH),
  ayat: requiredText(MAX_AYAT_LENGTH),
  isiAyat: requiredText(MAX_ISI_AYAT_LENGTH),
  deskripsi: requiredText(MAX_DESKRIPSI_LENGTH),
  imageUrl: storedImageUrlSchema,
});

export type RenunganInput = z.output<typeof renunganInputSchema>;
export type Renungan = RenunganInput & { id: string };
