import { Customer, Transaction } from '../schemas/transactionSchema';
import {
  DateRangePreset,
  formatDateShort,
  formatMonthLabel,
  getDateRangeBounds,
  getDayOfWeekName,
  getMonthKey,
} from '../utils/date';
import { percentageChange, safeDivide } from '../utils/calculations';

export interface OverviewMetrics {
  paytmObservedCollections: number;
  declaredCashSales: number;
  otherInflows: number;
  refundsAndReversals: number;
  successfulCount: number;
  failedCount: number;
  averageTransactionValue: number;
  repeatCustomerCount: number;
  totalActiveCustomers: number;
  repeatCustomerRate: number;
  collectionGrowthPct: number | null;
  dateRangeLabel: string;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  paytmCollections: number;
  cashDeclared: number;
  failedCount: number;
}

export interface MonthlyComparisonPoint {
  monthKey: string;
  monthLabel: string;
  paytmCollections: number;
  cashDeclared: number;
  successfulCount: number;
}

export interface DayOfWeekPoint {
  day: string;
  averageCollection: number;
  totalCollection: number;
}

export function filterTransactionsByDateRange(
  transactions: Transaction[],
  preset: DateRangePreset
): Transaction[] {
  const { start, end } = getDateRangeBounds(preset);
  return transactions.filter((t) => t.date >= start && t.date <= end);
}

export function computeOverviewMetrics(
  transactions: Transaction[],
  customers: Customer[],
  preset: DateRangePreset
): OverviewMetrics {
  const filtered = filterTransactionsByDateRange(transactions, preset);
  const { start, end } = getDateRangeBounds(preset);

  const paytmSuccessTxns = filtered.filter(
    (t) =>
      (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
      t.status === 'SUCCESS'
  );

  const paytmObservedCollections = paytmSuccessTxns.reduce(
    (sum, t) => sum + t.amount,
    0
  );

  const declaredCashSales = filtered
    .filter((t) => t.channel === 'Cash (Declared)' && t.status === 'SUCCESS')
    .reduce((sum, t) => sum + t.amount, 0);

  const otherInflows = filtered
    .filter(
      (t) =>
        t.channel !== 'Paytm UPI' &&
        t.channel !== 'Paytm QR' &&
        t.channel !== 'Cash (Declared)' &&
        t.status === 'SUCCESS'
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const refundsAndReversals = filtered
    .filter((t) => t.status === 'REFUNDED' || t.status === 'REVERSED')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const failedCount = filtered.filter((t) => t.status === 'FAILED').length;
  const successfulCount = paytmSuccessTxns.length;
  const averageTransactionValue = safeDivide(
    paytmObservedCollections,
    successfulCount,
    0
  );

  // Repeat customer rate based on active customers in the filtered period
  const activeCustomerIds = new Set(
    paytmSuccessTxns.map((t) => t.customerId).filter((id): id is string => Boolean(id))
  );
  const repeatCustomerIds = new Set(
    customers.filter((c) => c.isRepeat && activeCustomerIds.has(c.id)).map((c) => c.id)
  );
  const repeatCustomerRate =
    safeDivide(repeatCustomerIds.size, activeCustomerIds.size, 0) * 100;

  // Previous period growth comparison
  const startMs = new Date(`${start}T00:00:00`).getTime();
  const endMs = new Date(`${end}T00:00:00`).getTime();
  const spanDays = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
  const prevEnd = new Date(startMs - 86400000);
  const prevStart = new Date(prevEnd.getTime() - (spanDays - 1) * 86400000);
  const prevStartStr = prevStart.toISOString().slice(0, 10);
  const prevEndStr = prevEnd.toISOString().slice(0, 10);

  const prevPaytmCollections = transactions
    .filter(
      (t) =>
        t.date >= prevStartStr &&
        t.date <= prevEndStr &&
        (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
        t.status === 'SUCCESS'
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const collectionGrowthPct =
    preset === 'all'
      ? null
      : percentageChange(paytmObservedCollections, prevPaytmCollections);

  return {
    paytmObservedCollections,
    declaredCashSales,
    otherInflows,
    refundsAndReversals,
    successfulCount,
    failedCount,
    averageTransactionValue,
    repeatCustomerCount: repeatCustomerIds.size,
    totalActiveCustomers: activeCustomerIds.size,
    repeatCustomerRate,
    collectionGrowthPct,
    dateRangeLabel: preset === 'all' ? 'All demo data' : `${start} to ${end}`,
  };
}

export function computeDailyTrend(
  transactions: Transaction[],
  preset: DateRangePreset
): DailyTrendPoint[] {
  const filtered = filterTransactionsByDateRange(transactions, preset);
  const map = new Map<string, DailyTrendPoint>();

  for (const t of filtered) {
    const existing = map.get(t.date) ?? {
      date: t.date,
      label: formatDateShort(t.date),
      paytmCollections: 0,
      cashDeclared: 0,
      failedCount: 0,
    };

    if (
      (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
      t.status === 'SUCCESS'
    ) {
      existing.paytmCollections += t.amount;
    } else if (t.channel === 'Cash (Declared)' && t.status === 'SUCCESS') {
      existing.cashDeclared += t.amount;
    } else if (t.status === 'FAILED') {
      existing.failedCount += 1;
    }

    map.set(t.date, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function computeMonthlyComparison(
  transactions: Transaction[]
): MonthlyComparisonPoint[] {
  const map = new Map<string, MonthlyComparisonPoint>();

  for (const t of transactions) {
    const monthKey = getMonthKey(t.date);
    const existing = map.get(monthKey) ?? {
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      paytmCollections: 0,
      cashDeclared: 0,
      successfulCount: 0,
    };

    if (
      (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
      t.status === 'SUCCESS'
    ) {
      existing.paytmCollections += t.amount;
      existing.successfulCount += 1;
    } else if (t.channel === 'Cash (Declared)' && t.status === 'SUCCESS') {
      existing.cashDeclared += t.amount;
    }

    map.set(monthKey, existing);
  }

  return Array.from(map.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );
}

export function computeDayOfWeekBreakdown(
  transactions: Transaction[],
  preset: DateRangePreset
): DayOfWeekPoint[] {
  const filtered = filterTransactionsByDateRange(transactions, preset);
  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const totals = new Map<string, { sum: number; dates: Set<string> }>();

  for (const day of daysOrder) {
    totals.set(day, { sum: 0, dates: new Set() });
  }

  for (const t of filtered) {
    if (
      (t.channel === 'Paytm UPI' || t.channel === 'Paytm QR') &&
      t.status === 'SUCCESS'
    ) {
      const day = getDayOfWeekName(t.date);
      const entry = totals.get(day);
      if (entry) {
        entry.sum += t.amount;
        entry.dates.add(t.date);
      }
    }
  }

  return daysOrder.map((day) => {
    const entry = totals.get(day)!;
    return {
      day,
      totalCollection: entry.sum,
      averageCollection: Math.round(safeDivide(entry.sum, entry.dates.size, 0)),
    };
  });
}
