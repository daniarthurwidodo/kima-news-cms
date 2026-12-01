const MS_PER_MINUTE = 60_000;
const MS_PER_SECOND = 1000;

// Value for Retry-After: when the oldest counted entry drops out of the window.
export function secondsUntilWindowFrees(oldestEntry: Date, windowMinutes: number, now: Date = new Date()): number {
  const freesAt = oldestEntry.getTime() + windowMinutes * MS_PER_MINUTE;
  return Math.max(1, Math.ceil((freesAt - now.getTime()) / MS_PER_SECOND));
}
