import { createHash, randomBytes } from "node:crypto";
import {
  findActiveByTokenHash,
  insertSession,
  SessionAdmin,
  softDeleteByTokenHash,
} from "@/features/auth/data/adminSessionRepository";
import { findAdminByEmail } from "@/features/auth/data/adminUserRepository";
import { deleteAttempt } from "@/features/auth/data/loginAttemptRepository";
import { UnauthorizedError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { verifyPassword } from "@/features/auth/lib/password";
import { SESSION_TTL_SECONDS } from "@/features/auth/lib/sessionCookie";
import { parseOrThrow } from "@/shared/lib/validation";
import { loginSchema } from "@/features/auth/models/auth";
import { reserveLoginAttempt } from "./loginRateLimit";

const INVALID_CREDENTIALS_MESSAGE = "Email atau password salah";
const TOKEN_BYTES = 32;
// Verified against for unknown emails so both failures take the same time.
const UNKNOWN_ACCOUNT_HASH = `${"0".repeat(32)}:${"0".repeat(128)}`;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function createSession(adminUserId: string) {
  const token = randomBytes(TOKEN_BYTES).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await insertSession({ tokenHash: hashToken(token), adminUserId, expiresAt });
  return { token, expiresAt };
}

export async function login(input: unknown) {
  const { email, password } = parseOrThrow(loginSchema, input);
  const attemptId = await reserveLoginAttempt(email);

  const admin = await findAdminByEmail(email);
  const isPasswordValid = await verifyPassword(password, admin?.passwordHash ?? UNKNOWN_ACCOUNT_HASH);
  if (!admin || !isPasswordValid) {
    logger.warn("Login failed");
    throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
  }

  await deleteAttempt(attemptId);
  logger.info({ adminUserId: admin.id }, "Admin logged in");
  return { ...(await createSession(admin.id)), email: admin.email };
}

export async function logout(token: string | null): Promise<void> {
  if (!token) return;
  await softDeleteByTokenHash(hashToken(token));
  logger.info("Admin logged out");
}

export async function getSessionAdmin(token: string | null): Promise<SessionAdmin | null> {
  if (!token) return null;
  return findActiveByTokenHash(hashToken(token));
}
