/**
 * Dates for demo bookings. LINE's pickers speak local wall-clock time without
 * a zone; bookings run on Bangkok time.
 */

export const TIME_ZONE = "Asia/Bangkok";

/** How far ahead the customer and sales can pick a day. */
export const PICKER_DAYS = 90;

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Now in Bangkok as YYYY-MM-DDTHH:mm. */
export function bangkokNow(): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
      minute: "2-digit",
      month: "2-digit",
      timeZone: TIME_ZONE,
      year: "numeric",
    })
      .formatToParts(new Date())
      .map((part) => [part.type, part.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** A Bangkok calendar day plus some days, as YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, (day ?? 1) + days)).toISOString().slice(0, 10);
}

export const today = (): string => bangkokNow().slice(0, 10);

/** A picker value as an instant: Bangkok wall-clock time. */
export const instant = (value: string): Date =>
  new Date(DATE_PATTERN.test(value) ? `${value}T00:00:00+07:00` : `${value}:00+07:00`);

const DAY_FORMAT = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
  weekday: "short",
  year: "2-digit",
});
const TIME_FORMAT = new Intl.DateTimeFormat("th-TH", {
  hour: "2-digit",
  hourCycle: "h23",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

/** "ศุกร์ 20 พ.ย. 69" for a day, plus "10:00 น." when there is a time. */
export function thaiDate(value: string): string {
  const day = DAY_FORMAT.format(instant(value));
  return DATETIME_PATTERN.test(value) ? `${day} ${TIME_FORMAT.format(instant(value))} น.` : day;
}

/** A day the customer may still choose: from tomorrow, within the window. */
export function isBookableDay(value: string): boolean {
  return DATE_PATTERN.test(value) && value > today() && value <= addDays(today(), PICKER_DAYS);
}
