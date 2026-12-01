import { z } from "zod";

const SEPARATORS = /[\s\-().]/g;
const INDONESIAN_MOBILE = /^(?:\+62|62|0)(8\d+)$/;
const COUNTRY_CODE = "+62";
const MIN_DIGITS = 10;
const MAX_DIGITS = 15;
const DISPLAY_GROUP = /\d{1,4}/g;

function normalisePhone(input: string): string | null {
  const match = input.replace(SEPARATORS, "").match(INDONESIAN_MOBILE);
  if (!match) return null;

  const phone = `${COUNTRY_CODE}${match[1]}`;
  const digitCount = phone.length - 1;
  return digitCount >= MIN_DIGITS && digitCount <= MAX_DIGITS ? phone : null;
}

export const phoneSchema = z.string().transform((input, context) => {
  const phone = normalisePhone(input);
  if (phone) return phone;
  context.addIssue({ code: "custom", message: "Nomor HP tidak valid" });
  return z.NEVER;
});

export function formatPhone(phone: string): string {
  const local = phone.replace(COUNTRY_CODE, "0");
  return local.match(DISPLAY_GROUP)?.join("-") ?? local;
}
