export function safeDivide(numerator: number, denominator: number, fallback = 0): number {
  if (!denominator || Number.isNaN(denominator) || Number.isNaN(numerator)) {
    return fallback;
  }
  return numerator / denominator;
}

export function percentageChange(current: number, previous: number): number | null {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
