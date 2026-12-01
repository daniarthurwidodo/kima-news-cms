// ponytail: JSON lines to stdout/stderr (Vercel collects them); swap for pino if log volume grows
export const logger = {
  info(message: string, context: Record<string, unknown> = {}) {
    console.info(JSON.stringify({ level: "info", message, ...context }));
  },
  error(message: string, context: Record<string, unknown> = {}) {
    console.error(JSON.stringify({ level: "error", message, ...context }));
  },
};
