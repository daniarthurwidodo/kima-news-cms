import { z } from "zod";
import { FieldErrors, ValidationError } from "./errors";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;
const ROOT_FIELD = "body";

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
