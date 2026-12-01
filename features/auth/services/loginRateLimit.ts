import { findRecentAttemptTimes, insertAttempt, withEmailLock } from "@/features/auth/data/loginAttemptRepository";
import { RateLimitedError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";

export const MAX_FAILED_LOGINS = 5;
export const LOGIN_WINDOW_MINUTES = 15;
const WINDOW_MS = LOGIN_WINDOW_MINUTES * 60 * 1000;
const LIMIT_MESSAGE = `Terlalu banyak percobaan login. Coba lagi dalam ${LOGIN_WINDOW_MINUTES} menit.`;

function secondsUntilFree(oldestAttempt: Date): number {
  return Math.max(1, Math.ceil((oldestAttempt.getTime() + WINDOW_MS - Date.now()) / 1000));
}

// The attempt is recorded before the password check and removed again on success.
export function reserveLoginAttempt(email: string): Promise<string> {
  return withEmailLock(email, async (client) => {
    const attemptTimes = await findRecentAttemptTimes(client, email, LOGIN_WINDOW_MINUTES);
    if (attemptTimes.length >= MAX_FAILED_LOGINS) {
      const retryAfterSeconds = secondsUntilFree(attemptTimes[0]);
      logger.warn({ retryAfterSeconds }, "Login rate limited");
      throw new RateLimitedError(retryAfterSeconds, LIMIT_MESSAGE);
    }
    return insertAttempt(client, email);
  });
}
