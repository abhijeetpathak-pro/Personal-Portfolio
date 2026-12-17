import { brand } from "@shared/brand.config";
import { formatSlot } from "@shared/slots";

export function localTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || brand.timeZone;
  } catch {
    return brand.timeZone;
  }
}

/** Short city-like label for a time zone, e.g. "New York". */
export function zoneLabel(timeZone: string): string {
  const last = timeZone.split("/").pop() ?? timeZone;
  return last.replace(/_/g, " ");
}

export function dayKeyIn(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export type LocalDay = {
  key: string;
  weekday: string;
  day: string;
  month: string;
  long: string;
  slots: string[];
};

/** Group ISO slot strings by the visitor's local calendar day. */
export function groupByLocalDay(slots: string[], timeZone: string): LocalDay[] {
  const map = new Map<string, string[]>();
  for (const s of [...slots].sort()) {
    const key = dayKeyIn(s, timeZone);
    const list = map.get(key) ?? [];
    list.push(s);
    map.set(key, list);
  }
  return Array.from(map.entries()).map(([key, list]) => {
    const d = new Date(list[0]);
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(brand.locale, { timeZone, ...o }).format(d);
    return {
      key,
      weekday: f({ weekday: "short" }),
      day: f({ day: "numeric" }),
      month: f({ month: "short" }),
      long: f({ weekday: "long", month: "long", day: "numeric" }),
      slots: list,
    };
  });
}

export const timeOnly = (iso: string, timeZone?: string) => formatSlot(iso, { timeZone, withDate: false });
export const dateTime = (iso: string, timeZone?: string, withZone = false) =>
  formatSlot(iso, { timeZone, withDate: true, withZone });

export function relativeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} d ago`;
}

/** A small .ics file for a confirmed call. */
export function icsFile(opts: { start: string; minutes: number; title: string; description: string; url?: string | null }) {
  const start = new Date(opts.start);
  const end = new Date(start.getTime() + opts.minutes * 60000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${brand.name}//Call//EN`,
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-${Math.random().toString(36).slice(2)}@portfolio`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(opts.title)}`,
    `DESCRIPTION:${esc(opts.description)}`,
    opts.url ? `URL:${opts.url}` : "",
    opts.url ? `LOCATION:${esc(opts.url)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`;
}

export const mailto = (subject: string, body: string) =>
  `mailto:${brand.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const whatsapp = (text: string) => `https://wa.me/${brand.contact.whatsapp}?text=${encodeURIComponent(text)}`;

export const sms = (text: string) => `sms:${brand.contact.phoneDial}?&body=${encodeURIComponent(text)}`;
