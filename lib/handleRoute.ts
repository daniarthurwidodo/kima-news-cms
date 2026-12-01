import { unstable_rethrow } from "next/navigation";
import { AppError, ERROR_CODE, RateLimitedError, ValidationError } from "./errors";
import { fail, rateLimited } from "./http";
import { logger } from "./logger";

const INTERNAL_ERROR_MESSAGE = "Terjadi kesalahan pada server";
const INVALID_JSON_MESSAGE = "Invalid JSON body";

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError(INVALID_JSON_MESSAGE);
  }
}

function toErrorResponse(error: unknown): Response {
  if (error instanceof RateLimitedError) return rateLimited(error.message, error.retryAfterSeconds);
  if (error instanceof AppError) return fail(error.code, error.message, error.fields);

  const detail = error instanceof Error ? (error.stack ?? error.message) : String(error);
  logger.error("Unhandled route error", { error: detail });
  return fail(ERROR_CODE.INTERNAL_ERROR, INTERNAL_ERROR_MESSAGE);
}

export function handleRoute<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      // Next.js signals prerender bail-out, redirect and notFound by throwing.
      unstable_rethrow(error);
      return toErrorResponse(error);
    }
  };
}
