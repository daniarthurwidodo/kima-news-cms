import { z } from "zod";
import { paginationSchema } from "@/shared/lib/validation";

export const MAX_JUDUL_LENGTH = 150;
export const MAX_DESKRIPSI_LENGTH = 1000;

// Codes must match the rows in prayer_request_statuses.
export const PRAYER_STATUS = { NEW: "new", PRAYED: "prayed" } as const;
export type PrayerStatus = (typeof PRAYER_STATUS)[keyof typeof PRAYER_STATUS];

export const PRAYER_STATUS_LABEL: Record<PrayerStatus, string> = {
  new: "Baru",
  prayed: "Sudah didoakan",
};

const prayerStatusSchema =z.enum([PRAYER_STATUS.NEW, PRAYER_STATUS.PRAYED], "Status tidak dikenal");

export type PrayerRequest = {
  id: string;
  judul: string;
  deskripsi: string;
  status: PrayerStatus;
  createdAt: string;
  updatedAt: string;
};

export const submitPrayerRequestSchema = z.object({
  judul: z.string("Judul wajib diisi").trim()
    .min(1, "Judul wajib diisi")
    .max(MAX_JUDUL_LENGTH, `Judul maksimal ${MAX_JUDUL_LENGTH} karakter`),
  deskripsi: z.string("Deskripsi wajib diisi").trim()
    .min(1, "Deskripsi wajib diisi")
    .max(MAX_DESKRIPSI_LENGTH, `Deskripsi maksimal ${MAX_DESKRIPSI_LENGTH} karakter`),
  // Honeypot: hidden from people, filled in by bots.
  website: z.string().optional(),
});

export const updatePrayerStatusSchema = z.object({ status: prayerStatusSchema });

export const prayerRequestListQuerySchema = paginationSchema.extend({ status: prayerStatusSchema.optional() });
