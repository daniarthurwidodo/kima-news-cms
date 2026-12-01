import { ERROR_CODE, ErrorCode, FieldErrors } from "./errors";

export type PageMeta = { page: number; pageSize: number; total: number };
export type SuccessBody<T> = { data: T; meta?: PageMeta };
export type ErrorBody = { error: { code: ErrorCode; message: string; fields?: FieldErrors } };

const HTTP_STATUS = { OK: 200, CREATED: 201, NO_CONTENT: 204, SERVICE_UNAVAILABLE: 503 } as const;

export const ERROR_STATUS: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FEATURE_DISABLED: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

function success<T>(body: SuccessBody<T>, status: number): Response {
  return Response.json(body, { status });
}

export function ok<T>(data: T): Response {
  return success({ data }, HTTP_STATUS.OK);
}

export function okList<T>(data: T[], meta: PageMeta): Response {
  return success({ data, meta }, HTTP_STATUS.OK);
}

export function created<T>(data: T): Response {
  return success({ data }, HTTP_STATUS.CREATED);
}

export function noContent(): Response {
  return new Response(null, { status: HTTP_STATUS.NO_CONTENT });
}

export function serviceUnavailable<T>(data: T): Response {
  return success({ data }, HTTP_STATUS.SERVICE_UNAVAILABLE);
}

export function fail(code: ErrorCode, message: string, fields?: FieldErrors): Response {
  const body: ErrorBody = { error: { code, message, fields } };
  return Response.json(body, { status: ERROR_STATUS[code] });
}

export function rateLimited(message: string, retryAfterSeconds: number): Response {
  const response = fail(ERROR_CODE.RATE_LIMITED, message);
  response.headers.set("Retry-After", String(retryAfterSeconds));
  return response;
}
