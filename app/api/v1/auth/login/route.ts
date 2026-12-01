import { handleRoute, readJsonBody } from "@/shared/lib/handleRoute";
import { ok } from "@/shared/lib/http";
import { IS_SECURE_COOKIE } from "@/features/auth/lib/session";
import { buildSessionCookie } from "@/features/auth/lib/sessionCookie";
import { login } from "@/features/auth/services/authService";

export const POST = handleRoute(async (request: Request) => {
  const { token, email } = await login(await readJsonBody(request));
  const response = ok({ email });
  response.headers.append("Set-Cookie", buildSessionCookie(token, IS_SECURE_COOKIE));
  return response;
});
