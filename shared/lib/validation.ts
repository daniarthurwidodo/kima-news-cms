import { z } from "zod";
import { FieldErrors, ValidationError } from "./errors";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;
const ROOT_FIELD = "body";
// Positive BIGSERIAL id; 18 digits always fit in a BIGINT.
export const ID_PATTERN = /^[1-9]\d{0,17}$/;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(DEFAULT_PAGE).default(DEFAULT_PAGE),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  q: z.string().trim().max(MAX_SEARCH_LENGTH).optional(),
});

export function parseOrThrow<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join(".") || ROOT_FIELD] ??= issue.message;
  }
  throw new ValidationError(undefined, fields);
}

const idParamsSchema = z.object({ id: z.string().regex(ID_PATTERN, "ID harus berupa angka") });

/** For the `:id` path segment: a bad value is a 400 with `fields.id`. */
export function parseIdParam(id: string): string {
  return parseOrThrow(idParamsSchema, { id }).id;
}
