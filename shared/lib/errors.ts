export const ERROR_CODE = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FEATURE_DISABLED: "FEATURE_DISABLED",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE];
export type FieldErrors = Record<string, string>;

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Data tidak valid", fields?: FieldErrors) {
    super(ERROR_CODE.VALIDATION_ERROR, message, fields);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Silakan login kembali") {
    super(ERROR_CODE.UNAUTHORIZED, message);
  }
}

export class FeatureDisabledError extends AppError {
  constructor(message = "Fitur ini sedang tidak tersedia") {
    super(ERROR_CODE.FEATURE_DISABLED, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan") {
    super(ERROR_CODE.NOT_FOUND, message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Data sudah ada", fields?: FieldErrors) {
    super(ERROR_CODE.CONFLICT, message, fields);
  }
}

export class RateLimitedError extends AppError {
  constructor(
    readonly retryAfterSeconds: number,
    message = "Terlalu banyak permintaan. Coba lagi nanti.",
  ) {
    super(ERROR_CODE.RATE_LIMITED, message);
  }
}
