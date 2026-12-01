import { z } from "zod";

const MAX_EMAIL_LENGTH = 255;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Email tidak valid").max(MAX_EMAIL_LENGTH, "Email terlalu panjang")),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, "Password terlalu panjang"),
});
