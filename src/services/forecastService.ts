import { Transaction } from '../schemas/transactionSchema';
import { safeDivide } from '../utils/calculations';
import { DEMO_REFERENCE_DATE, formatDateShort } from '../utils/date';

export interface ForecastPoint {
  date: string;
  label: string;
  conservative: number;
  expected: number;
  optimistic: number;
}

export interface ForecastSummary {
  horizonDays: number;
  historicalDaysUsed: number;
  dailyAverageObserved: number;
  expectedTotal: number;
  conservativeTotal: number;
  optimisticTotal: number;
  methodDescription: string;
  limitations: string[];
  points: ForecastPoint[];
}

export function computeDeterministicForecast(
  transactions: Transaction[],
  horizonDays = 14
): ForecastSummary {
  const paytmSuccess = transactions.filter(
    (t) =>
      (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
      t.status === 'SUCCESS'
  );

  if (paytmSuccess.length === 0) {
    return {
      horizonDays,
      historicalDaysUsed: 0,
      dailyAverageObserved: 0,
      expectedTotal: 0,
      conservativeTotal: 0,
      optimisticTotal: 0,
      methodDescription:
        'No historical Paytm-observed collections available to compute a baseline forecast.',
      limitations: ['Insufficient historical data.'],
      points: [],
    };
  }

  // Group by date for the last 30 days
  const dailyMap = new Map<string, number>();
  for (const t of paytmSuccess) {
    dailyMap.set(t.date, (dailyMap.get(t.date) ?? 0) + t.amount);
  }

  const sortedDates = Array.from(dailyMap.keys()).sort();
  const recentDates = sortedDates.slice(-30);
  const recentTotal = recentDates.reduce(
    (sum, d) => sum + (dailyMap.get(d) ?? 0),
    0
  );
  const dailyAverageObserved = Math.round(
    safeDivide(recentTotal, recentDates.length, 0)
  );

  // Day-of-week multiplier relative to overall average
  const dowTotals = new Array(7).fill(0);
  const dowCounts = new Array(7).fill(0);
  for (const d of recentDates) {
    const dow = new Date(`${d}T00:00:00`).getDay();
    dowTotals[dow] += dailyMap.get(d) ?? 0;
    dowCounts[dow] += 1;
  }

  const points: ForecastPoint[] = [];
  const refDate = new Date(`${DEMO_REFERENCE_DATE}T00:00:00`);

  for (let i = 1; i <= horizonDays; i++) {
    const target = new Date(refDate);
    target.setDate(target.getDate() + i);
    const yyyy = target.getFullYear();
    const mm = String(target.getMonth() + 1).padStart(2, '0');
    const dd = String(target.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dow = target.getDay();

    const dowAvg = dowCounts[dow] > 0 ? dowTotals[dow] / dowCounts[dow] : dailyAverageObserved;
    const expected = Math.round(dowAvg);
    const conservative = Math.round(expected * 0.85);
    const optimistic = Math.round(expected * 1.15);

    points.push({
      date: dateStr,
      label: formatDateShort(dateStr),
      conservative,
      expected,
      optimistic,
    });
  }

  return {
    horizonDays,
    historicalDaysUsed: recentDates.length,
    dailyAverageObserved,
    expectedTotal: points.reduce((s, p) => s + p.expected, 0),
    conservativeTotal: points.reduce((s, p) => s + p.conservative, 0),
    optimisticTotal: points.reduce((s, p) => s + p.optimistic, 0),
    methodDescription:
      'Day-of-week weighted moving average using the last 30 observed days. Conservative (-15%) and Optimistic (+15%) bands illustrate normal retail variance.',
    limitations: [
      'Forecasts are estimates based on past Paytm-observed collections, not guarantees.',
      'Does not account for unrecorded cash sales, seasonal festivals, or sudden supply disruptions.',
    ],
    points,
  };
}
