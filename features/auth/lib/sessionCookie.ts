// Free of database imports so proxy.ts can use it.
export const SESSION_COOKIE = "kima_session";
export const SESSION_TTL_DAYS = 7;
export const SESSION_TTL_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60;

function serializeCookie(value: string, maxAgeSeconds: number, isSecure: boolean): string {
  const attributes = [`${SESSION_COOKIE}=${value}`, "Path=/", `Max-Age=${maxAgeSeconds}`, "HttpOnly", "SameSite=Lax"];
  if (isSecure) attributes.push("Secure");
  return attributes.join("; ");
}

export function buildSessionCookie(token: string, isSecure: boolean): string {
  return serializeCookie(token, SESSION_TTL_SECONDS, isSecure);
}

export function clearSessionCookie(isSecure: boolean): string {
  return serializeCookie("", 0, isSecure);
}

export function readSessionToken(request: Request): string | null {
  const pairs = request.headers.get("cookie")?.split(";") ?? [];
  const prefix = `${SESSION_COOKIE}=`;
  const match = pairs.map((pair) => pair.trim()).find((pair) => pair.startsWith(prefix));
  return match?.slice(prefix.length) || null;
}
