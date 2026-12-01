import { createHash } from "node:crypto";

const FORWARDED_FOR_HEADER = "x-forwarded-for";
const UNKNOWN_IP = "unknown";
const MISSING_SALT_MESSAGE = "PRAYER_HASH_SALT is not set";

function readSalt(): string {
  const salt = process.env.PRAYER_HASH_SALT;
  if (!salt) throw new Error(MISSING_SALT_MESSAGE);
  return salt;
}

export function assertSaltConfigured(): void {
  readSalt();
}

// Vercel puts the real client first. Without the header (local curl) everyone shares one bucket.
export function clientIpOf(request: Request): string {
  const firstEntry = request.headers.get(FORWARDED_FOR_HEADER)?.split(",")[0]?.trim();
  return firstEntry || UNKNOWN_IP;
}

// Only this hash is stored: it rate limits without keeping the IP.
export function submitterHashOf(ip: string): string {
  return createHash("sha256").update(`${ip}${readSalt()}`).digest("hex");
}
