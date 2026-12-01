import type { SessionAdmin } from "@/features/auth/data/adminSessionRepository";
import { getSessionAdmin } from "@/features/auth/services/authService";
import { UnauthorizedError } from "@/shared/lib/errors";
import { readSessionToken } from "./sessionCookie";

export const IS_SECURE_COOKIE = process.env.NODE_ENV === "production";

export async function requireAdmin(request: Request): Promise<SessionAdmin> {
  const admin = await getSessionAdmin(readSessionToken(request));
  if (!admin) throw new UnauthorizedError();
  return admin;
}
