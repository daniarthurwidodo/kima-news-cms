import { handleRoute } from "@/shared/lib/handleRoute";
import { noContent } from "@/shared/lib/http";
import { IS_SECURE_COOKIE } from "@/features/auth/lib/session";
import { clearSessionCookie, readSessionToken } from "@/features/auth/lib/sessionCookie";
import { logout } from "@/features/auth/services/authService";

export const POST = handleRoute(async (request: Request) => {
  await logout(readSessionToken(request));
  const response = noContent();
  response.headers.append("Set-Cookie", clearSessionCookie(IS_SECURE_COOKIE));
  return response;
});
