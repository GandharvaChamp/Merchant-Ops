export type DateRangePreset = '7d' | '30d' | '90d' | '6m' | 'all';

export const DEMO_REFERENCE_DATE = '2026-12-16';

export function parseISODate(dateStr: string): Date | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    return null;
  }
  const d = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDateShort(dateStr: string): string {
  const d = parseISODate(dateStr);
  if (!d) return 'Invalid date';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

export function formatDateFull(dateStr: string): string {
  const d = parseISODate(dateStr);
  if (!d) return 'Invalid date';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export function getDateRangeBounds(
  preset: DateRangePreset,
  referenceDateStr = DEMO_REFERENCE_DATE
): { start: string; end: string } {
  const ref = parseISODate(referenceDateStr) ?? new Date();
  const end = referenceDateStr.slice(0, 10);
  if (preset === 'all') {
    return { start: '2000-01-01', end };
  }
  const start = new Date(ref);
  if (preset === '7d') start.setDate(start.getDate() - 6);
  else if (preset === '30d') start.setDate(start.getDate() - 29);
  else if (preset === '90d') start.setDate(start.getDate() - 89);
  else if (preset === '6m') start.setMonth(start.getMonth() - 6);

  const yyyy = start.getFullYear();
  const mm = String(start.getMonth() + 1).padStart(2, '0');
  const dd = String(start.getDate()).padStart(2, '0');
  return { start: `${yyyy}-${mm}-${dd}`, end };
}

export function getDayOfWeekName(dateStr: string): string {
  const d = parseISODate(dateStr);
  if (!d) return 'Unknown';
  return d.toLocaleDateString('en-IN', { weekday: 'short' });
}
