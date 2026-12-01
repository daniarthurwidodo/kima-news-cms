import type { ErrorBody, SuccessBody } from "@/shared/lib/http";

const NO_CONTENT_STATUS = 204;
const UNKNOWN_ERROR_CODE = "INTERNAL_ERROR";
const UNKNOWN_ERROR_MESSAGE = "Terjadi kesalahan pada server";

type ApiErrorInit = { status: number; code: string; message: string; fields?: Record<string, string> };

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor({ status, code, message, fields }: ApiErrorInit) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export function jsonRequest(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<SuccessBody<T> | null> {
  const response = await (init ? fetch(path, init) : fetch(path));
  if (response.status === NO_CONTENT_STATUS) return null;

  const body = (await readBody(response)) as Partial<SuccessBody<T> & ErrorBody> | null;
  if (response.ok && body && "data" in body) return body as SuccessBody<T>;

  const fallback = { code: UNKNOWN_ERROR_CODE, message: UNKNOWN_ERROR_MESSAGE };
  throw new ApiError({ status: response.status, ...(body?.error ?? fallback) });
}
