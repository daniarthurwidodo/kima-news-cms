import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const SALT_BYTES = 16;
const KEY_BYTES = 64;
const SEPARATOR = ":";
const deriveKey = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, KEY_BYTES);
  return [salt.toString("hex"), key.toString("hex")].join(SEPARATOR);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltHex = "", keyHex = ""] = stored.split(SEPARATOR);
  const expected = Buffer.from(keyHex, "hex");
  if (expected.length !== KEY_BYTES) return false;

  const actual = await deriveKey(password, Buffer.from(saltHex, "hex"), KEY_BYTES);
  return timingSafeEqual(actual, expected);
}
