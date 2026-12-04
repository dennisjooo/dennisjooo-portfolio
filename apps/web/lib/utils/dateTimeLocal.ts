// <input type="datetime-local"> reads and writes wall-clock time with no zone.

export function toDateTimeLocal(value: Date | string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

export function fromDateTimeLocal(value: string): Date | null {
  return value ? new Date(value) : null;
}
