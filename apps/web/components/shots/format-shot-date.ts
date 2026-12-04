import { format } from "date-fns";

// takenAt is the photo's local clock time stored in the UTC parts, and UTC midnight when only a
// day was given. Reading the UTC parts keeps the server render and the browser render the same
// whatever either time zone is.
function utcParts(iso: string): Date {
  const date = new Date(iso);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
}

function hasClockTime(iso: string): boolean {
  return new Date(iso).getTime() % 86_400_000 !== 0;
}

export function formatShotDate(iso: string): string {
  return format(
    utcParts(iso),
    hasClockTime(iso) ? "d MMM yyyy, HH:mm" : "d MMM yyyy",
  );
}

/** The form's takenAt value: a bare day, or a day and clock time ending in Z. */
export function toTakenAtInputValue(iso: string): string {
  const parts = utcParts(iso);
  const day = format(parts, "yyyy-MM-dd");
  return hasClockTime(iso) ? `${day}T${format(parts, "HH:mm:ss")}Z` : day;
}

export function joinTakenAt(date: string, time: string): string {
  if (!date) return "";
  if (!time) return date;
  return `${date}T${time.length === 5 ? `${time}:00` : time}Z`;
}

export function splitTakenAt(value: string): { date: string; time: string } {
  const match = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/.exec(value);
  return { date: match?.[1] ?? "", time: match?.[2] ?? "" };
}

export function calendarDayFromInput(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}
