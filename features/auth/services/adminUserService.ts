import { findAdminByEmail, insertAdmin } from "@/features/auth/data/adminUserRepository";
import { ConflictError } from "@/shared/lib/errors";
import { hashPassword } from "@/features/auth/lib/password";
import { parseOrThrow } from "@/shared/lib/validation";
import { loginSchema } from "@/features/auth/models/auth";

const EMAIL_TAKEN_MESSAGE = "Email sudah terdaftar";

export async function createAdmin(input: unknown): Promise<string> {
  const { email, password } = parseOrThrow(loginSchema, input);
  if (await findAdminByEmail(email)) throw new ConflictError(EMAIL_TAKEN_MESSAGE, { email: EMAIL_TAKEN_MESSAGE });

  await insertAdmin({ email, passwordHash: await hashPassword(password) });
  return email;
}
