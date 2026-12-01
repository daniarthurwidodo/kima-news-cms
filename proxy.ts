import { NextRequest, NextResponse } from "next/server";
import { ERROR_CODE } from "@/shared/lib/errors";
import { fail } from "@/shared/lib/http";
import { logger } from "@/shared/lib/logger";
import { REQUEST_ID_HEADER, requestIdOf } from "@/shared/lib/requestLog";
import { SESSION_COOKIE } from "@/features/auth/lib/sessionCookie";
import { loginPathFor } from "@/shared/models/navigation";

const API_PREFIX = "/api/";
const NO_SESSION_MESSAGE = "Silakan login kembali";

function rejectApiRequest(request: NextRequest): Response {
  const response = fail(ERROR_CODE.UNAUTHORIZED, NO_SESSION_MESSAGE);
  const requestId = requestIdOf(request);
  response.headers.set(REQUEST_ID_HEADER, requestId);
  const { method, nextUrl } = request;
  logger.warn({ requestId, method, path: nextUrl.pathname, status: response.status }, "Request rejected");
  return response;
}

// Optimistic check only: every admin route handler also verifies the session with requireAdmin.
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith(API_PREFIX)) return rejectApiRequest(request);
  return NextResponse.redirect(new URL(loginPathFor(`${pathname}${search}`), request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/api/v1/admin/:path*"],
};
