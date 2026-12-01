import { randomUUID } from "node:crypto";
import { logger } from "./logger";

const INCOMING_ID_HEADERS = ["x-vercel-id", "x-request-id"];
const SERVER_ERROR_STATUS = 500;
const CLIENT_ERROR_STATUS = 400;

export const REQUEST_ID_HEADER = "X-Request-Id";

export function requestIdOf(request?: Request): string {
  const incoming = INCOMING_ID_HEADERS.map((header) => request?.headers.get(header)).find(Boolean);
  return incoming ?? randomUUID();
}

function levelFor(status: number) {
  if (status >= SERVER_ERROR_STATUS) return "error";
  return status >= CLIENT_ERROR_STATUS ? "warn" : "info";
}

type FinishedRequest = { request?: Request; requestId: string; status: number; startedAt: number };

export function logFinishedRequest({ request, requestId, status, startedAt }: FinishedRequest): void {
  const entry = {
    requestId,
    method: request?.method,
    // Path only: query strings can hold personal data.
    path: request ? new URL(request.url).pathname : undefined,
    status,
    durationMs: Math.round(performance.now() - startedAt),
  };
  logger[levelFor(status)](entry, "Request finished");
}
