const DAY = 86_400_000;
const ZONE: Record<string, string> = { IN: "Asia/Kolkata", SA: "Asia/Riyadh" };

/** Today and thirty days on, as the country's own calendar dates (YYYY-MM-DD). */
export function nextThirtyDays(now: Date, country: string) {
  const day = (date: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONE[country] ?? "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  return { from: day(now), to: day(new Date(now.getTime() + 30 * DAY)) };
}
