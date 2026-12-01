export const APP_TIME_ZONE = "Asia/Jakarta";
// en-CA formats dates as YYYY-MM-DD.
const ISO_DATE_LOCALE = "en-CA";

const DISPLAY_LOCALE = "id-ID";

export function formatDateTime(isoDateTime: string): string {
  const formatter = new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: APP_TIME_ZONE,
  });
  return formatter.format(new Date(isoDateTime));
}

export function formatDate(isoDate: string): string {
  const formatter = new Intl.DateTimeFormat(DISPLAY_LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: APP_TIME_ZONE,
  });
  return formatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export function todayInAppZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat(ISO_DATE_LOCALE, { timeZone: APP_TIME_ZONE }).format(now);
}
