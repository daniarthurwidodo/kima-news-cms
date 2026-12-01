// ponytail: JSON lines to stderr (Vercel collects them); swap for pino if log volume grows
export const logger = {
  error(message: string, context: Record<string, unknown> = {}) {
    console.error(JSON.stringify({ level: "error", message, ...context }));
  },
};
