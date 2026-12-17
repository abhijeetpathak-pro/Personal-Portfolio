import { brand } from "./brand.config";

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? "0");
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  return asUtc - instant.getTime();
}

/** Convert a wall-clock time in `timeZone` to a UTC Date. */
export function zonedToUtc(year: number, month: number, day: number, hour: number, minute: number, timeZone: string): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let offset = zoneOffsetMs(new Date(guess), timeZone);
  let result = guess - offset;
  // Second pass handles days when the offset changes (DST).
  const offset2 = zoneOffsetMs(new Date(result), timeZone);
  if (offset2 !== offset) {
    offset = offset2;
    result = guess - offset;
  }
  return new Date(result);
}

/** Calendar date (y, m, d, weekday 1–7) of an instant in `timeZone`. */
function zonedDate(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(instant);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  const weekdayMap: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: weekdayMap[get("weekday")] ?? 1,
  };
}

export type SlotDay = {
  /** YYYY-MM-DD in the owner's time zone */
  key: string;
  slots: string[]; // ISO strings (UTC)
};

/** All bookable slots from now, grouped by the owner's calendar day. */
export function buildSlotDays(now: Date = new Date()): SlotDay[] {
  const { weekdays, times, daysAhead, minNoticeHours } = brand.calls;
  const tz = brand.timeZone;
  const earliest = now.getTime() + minNoticeHours * 3600_000;
  const days: SlotDay[] = [];
  for (let i = 0; i <= daysAhead + 7 && days.length < daysAhead; i++) {
    const probe = new Date(now.getTime() + i * 86_400_000);
    const d = zonedDate(probe, tz);
    if (!(weekdays as readonly number[]).includes(d.weekday)) continue;
    const key = `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
    if (days.some(x => x.key === key)) continue;
    const slots = times
      .map(t => {
        const [h, m] = t.split(":").map(Number);
        return zonedToUtc(d.year, d.month, d.day, h, m, tz);
      })
      .filter(s => s.getTime() >= earliest)
      .map(s => s.toISOString());
    if (slots.length) days.push({ key, slots });
  }
  return days;
}

/** True when `iso` is one of the configured slots and still bookable. */
export function isValidSlot(iso: string, now: Date = new Date()): boolean {
  return buildSlotDays(now).some(d => d.slots.includes(new Date(iso).toISOString()));
}

export function formatSlot(
  iso: string | Date,
  opts: { timeZone?: string; withDate?: boolean; withZone?: boolean } = {},
): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const { timeZone, withDate = true, withZone = false } = opts;
  const fmt = new Intl.DateTimeFormat(brand.locale, {
    timeZone,
    weekday: withDate ? "short" : undefined,
    month: withDate ? "short" : undefined,
    day: withDate ? "numeric" : undefined,
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: withZone ? "short" : undefined,
  });
  return fmt.format(date);
}

export function formatDayKey(key: string, part: "weekday" | "day" | "month" | "full"): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  const options: Intl.DateTimeFormatOptions =
    part === "weekday"
      ? { weekday: "short", timeZone: "UTC" }
      : part === "day"
        ? { day: "numeric", timeZone: "UTC" }
        : part === "month"
          ? { month: "short", timeZone: "UTC" }
          : { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat(brand.locale, options).format(date);
}
