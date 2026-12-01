import pino, { DestinationStream, LoggerOptions } from "pino";

const SENSITIVE_KEYS = [
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "cookie",
  "authorization",
  "set-cookie",
  "connectionString",
  "databaseUrl",
];
const REDACTED = "[redacted]";
const TEST_ENV = "test";

// Bracket notation because "set-cookie" is not a valid dotted path.
const redactPaths = SENSITIVE_KEYS.flatMap((key) => [`["${key}"]`, `*["${key}"]`]);

function defaultLevel(): string {
  return process.env.LOG_LEVEL ?? (process.env.NODE_ENV === TEST_ENV ? "silent" : "info");
}

export function createLogger(options: LoggerOptions = {}, destination?: DestinationStream) {
  const settings: LoggerOptions = {
    level: defaultLevel(),
    base: undefined,
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
    redact: { paths: redactPaths, censor: REDACTED },
    ...options,
  };
  return destination ? pino(settings, destination) : pino(settings);
}

export const logger = createLogger();
