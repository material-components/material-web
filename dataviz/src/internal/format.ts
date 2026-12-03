const compact = new Intl.NumberFormat(undefined, {notation: 'compact', maximumFractionDigits: 1});
const full = new Intl.NumberFormat(undefined, {maximumFractionDigits: 2});

/** Short axis tick label: 12.5K, 3M. */
export const formatTick = (v: number) => compact.format(v);
/** Tooltip / table value. */
export const formatValue = (v: number | null | undefined) =>
  v === null || v === undefined || Number.isNaN(v) ? '–' : full.format(v);

export function formatDate(d: Date) {
  return d.toLocaleDateString(undefined, {year: 'numeric', month: 'short', day: 'numeric'});
}

export function formatAny(v: unknown): string {
  if (v instanceof Date) return formatDate(v);
  if (typeof v === 'number') return formatValue(v);
  return v === undefined || v === null ? '' : String(v);
}

/** Rough text width for layout (avoids measuring the DOM). */
export const textWidth = (s: string, px = 11) => s.length * px * 0.6;
