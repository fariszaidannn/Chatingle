// "2026-12-31T11:05:00Z" → "31 Aralık 14:05", in the time zone of the device
export function dayAndTime(date: string): string {
  return new Date(date).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}
