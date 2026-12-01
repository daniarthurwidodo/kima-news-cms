import { findRecentAttemptTimes, insertAttempt, withEmailLock } from "@/features/auth/data/loginAttemptRepository";
import { RateLimitedError } from "@/shared/lib/errors";
import { logger } from "@/shared/lib/logger";
import { secondsUntilWindowFrees } from "@/shared/lib/rateLimit";

export const MAX_FAILED_LOGINS = 5;
export const LOGIN_WINDOW_MINUTES = 15;
const LIMIT_MESSAGE = `Terlalu banyak percobaan login. Coba lagi dalam ${LOGIN_WINDOW_MINUTES} menit.`;

// The attempt is recorded before the password check and removed again on success.
export function reserveLoginAttempt(email: string): Promise<string> {
  return withEmailLock(email, async (client) => {
    const attemptTimes = await findRecentAttemptTimes(client, email, LOGIN_WINDOW_MINUTES);
    if (attemptTimes.length >= MAX_FAILED_LOGINS) {
      const retryAfterSeconds = secondsUntilWindowFrees(attemptTimes[0], LOGIN_WINDOW_MINUTES);
      logger.warn({ retryAfterSeconds }, "Login rate limited");
      throw new RateLimitedError(retryAfterSeconds, LIMIT_MESSAGE);
    }
    return insertAttempt(client, email);
  });
}
