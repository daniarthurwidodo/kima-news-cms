export const APP_TIME_ZONE = "Asia/Jakarta";
// en-CA formats dates as YYYY-MM-DD.
const ISO_DATE_LOCALE = "en-CA";

export function todayInAppZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat(ISO_DATE_LOCALE, { timeZone: APP_TIME_ZONE }).format(now);
}
