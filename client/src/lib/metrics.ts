import { brand } from "@shared/brand.config";

export type Result = {
  label: string;
  before: string;
  after: string;
  unit: string;
  better: "lower" | "higher";
};

const TIME_UNITS = ["s", "ms", "min", "h", "sec"];

export function parseMetric(value: string): number {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

export function decimalsOf(value: string): number {
  const part = String(value).replace(/,/g, "").split(".")[1];
  return part ? part.length : 0;
}

export function formatMetric(n: number, decimals: number, grouped: boolean): string {
  return new Intl.NumberFormat(brand.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: grouped,
  }).format(n);
}

const tidy = (f: number) => (f >= 10 ? String(Math.round(f)) : String(Math.round(f * 10) / 10));

/** "4× faster", "66% less", "+29%" … */
export function improvement(r: Result): string {
  const b = parseMetric(r.before);
  const a = parseMetric(r.after);
  if (r.better === "lower") {
    if (a <= 0 || b <= 0 || a >= b) return "";
    if (TIME_UNITS.includes(r.unit.trim().toLowerCase())) return `${tidy(b / a)}× faster`;
    return `${Math.round((1 - a / b) * 100)}% less`;
  }
  if (a <= b) return "";
  if (b <= 0) return `+${r.after}${r.unit.trim() === "%" ? " pts" : ` ${r.unit}`}`.trim();
  const f = a / b;
  if (f >= 2) return `${tidy(f)}× more`;
  return `+${Math.round((f - 1) * 100)}%`;
}

/** Bar widths (percent) for the before and after values. */
export function barWidths(r: Result): { before: number; after: number } {
  const b = parseMetric(r.before);
  const a = parseMetric(r.after);
  const max = Math.max(a, b) || 1;
  const clamp = (v: number) => Math.max(4, Math.min(100, v));
  return { before: clamp((b / max) * 100), after: clamp((a / max) * 100) };
}

/** Compact "2.4s → 0.6s" text. */
export function beforeAfter(r: Result): string {
  const unit = r.unit.trim();
  const joiner = unit && /^[a-z%]{1,3}$/i.test(unit) && unit !== "jobs/s" ? "" : " ";
  const u = unit ? `${joiner}${unit}` : "";
  return `${r.before}${u} → ${r.after}${u}`;
}

export function unitJoiner(unit: string) {
  const u = unit.trim();
  return u && /^[a-z%]{1,3}$/i.test(u) ? "" : " ";
}
