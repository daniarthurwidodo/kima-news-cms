import { unstable_rethrow } from "next/navigation";
import { AppError, ERROR_CODE, RateLimitedError, ValidationError } from "./errors";
import { fail, rateLimited } from "./http";
import { logger } from "./logger";
import { logFinishedRequest, REQUEST_ID_HEADER, requestIdOf } from "./requestLog";

const INTERNAL_ERROR_MESSAGE = "Terjadi kesalahan pada server";
const INVALID_JSON_MESSAGE = "Invalid JSON body";
const INVALID_FORM_MESSAGE = "Invalid form data";

export async function readJsonBody(request: Request): Promise<unknown> {
  return parseJsonText(await request.text());
}

// For routes that must check something (e.g. a rate limit) before a bad body may answer 400.
export function parseJsonText(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ValidationError(INVALID_JSON_MESSAGE);
  }
}

export async function readFormData(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw new ValidationError(INVALID_FORM_MESSAGE, { file: INVALID_FORM_MESSAGE });
  }
}

function toErrorResponse(error: unknown, requestId: string): Response {
  if (error instanceof RateLimitedError) return rateLimited(error.message, error.retryAfterSeconds);
  if (error instanceof AppError) return fail(error.code, error.message, error.fields);

  logger.error({ err: error, requestId }, "Unhandled route error");
  return fail(ERROR_CODE.INTERNAL_ERROR, INTERNAL_ERROR_MESSAGE);
}

export function handleRoute<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args): Promise<Response> => {
    const startedAt = performance.now();
    const request = args[0] instanceof Request ? args[0] : undefined;
    let outcome: { response: Response } | { error: unknown };
    try {
      outcome = { response: await handler(...args) };
    } catch (error) {
      // Next.js signals prerender bail-out, redirect and notFound by throwing.
      unstable_rethrow(error);
      outcome = { error };
    }
    // Read headers and generate ids only after the handler: Next forbids both during prerender.
    const requestId = requestIdOf(request);
    const response = "response" in outcome ? outcome.response : toErrorResponse(outcome.error, requestId);
    response.headers.set(REQUEST_ID_HEADER, requestId);
    logFinishedRequest({ request, requestId, status: response.status, startedAt });
    return response;
  };
}
