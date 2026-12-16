import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { computeOverviewMetrics, filterTransactionsByDateRange } from '../../services/analyticsService';
import { computeDeterministicForecast } from '../../services/forecastService';
import { computeReadinessSummary } from '../../services/readinessService';
import { computeReconciliationSummary } from '../../services/reconciliationService';
import { exportToCsv, exportToPdf } from '../../services/reportService';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';

type ReportType =
  | 'payment_performance'
  | 'collection_forecast'
  | 'financial_readiness'
  | 'transaction_classification'
  | 'reconciliation'
  | 'ca_summary';

const REPORT_OPTIONS: { value: ReportType; label: string }[] = [
  { value: 'payment_performance', label: 'Payment Performance' },
  { value: 'collection_forecast', label: 'Collection Forecast (14-Day)' },
  { value: 'financial_readiness', label: 'Financial Readiness' },
  { value: 'transaction_classification', label: 'Transaction Classification' },
  { value: 'reconciliation', label: 'Reconciliation Summary' },
  { value: 'ca_summary', label: 'CA-Ready Records Summary' },
];

export const ReportsPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const customers = useAppStore((s) => s.customers);
  const expenses = useAppStore((s) => s.expenses);
  const liabilities = useAppStore((s) => s.liabilities);
  const checklist = useAppStore((s) => s.checklist);
  const dateRange = useAppStore((s) => s.dateRange);
  const merchant = useAppStore((s) => s.merchant);

  const [reportType, setReportType] = useState<ReportType>('payment_performance');

  const previewData = useMemo(() => {
    const filtered = filterTransactionsByDateRange(transactions, dateRange);
    if (reportType === 'payment_performance') {
      const m = computeOverviewMetrics(transactions, customers, dateRange);
      return {
        headers: ['Metric', 'Value', 'Provenance'],
        rows: [
          ['Paytm-Observed Collections', formatINR(m.paytmObservedCollections), 'Observed'],
          ['Successful Transactions', String(m.successfulCount), 'Observed'],
          ['Average Transaction Value', formatINR(m.averageTransactionValue), 'Observed'],
          ['Repeat Customer Rate', `${m.repeatCustomerRate.toFixed(1)}%`, 'Observed'],
          ['Declared Cash Sales', formatINR(m.declaredCashSales), 'Merchant-declared'],
          ['Refunds & Reversals', formatINR(m.refundsAndReversals), 'Observed'],
          ['Failed Payments', String(m.failedCount), 'Observed'],
        ],
      };
    }

    if (reportType === 'collection_forecast') {
      const f = computeDeterministicForecast(transactions, 14);
      return {
        headers: ['Date', 'Conservative', 'Expected', 'Optimistic'],
        rows: f.points.map((p) => [
          p.date,
          formatINR(p.conservative),
          formatINR(p.expected),
          formatINR(p.optimistic),
        ]),
      };
    }

    if (reportType === 'financial_readiness') {
      const r = computeReadinessSummary(transactions, expenses, liabilities, checklist);
      return {
        headers: ['Indicator', 'Value', 'Provenance'],
        rows: [
          ['Paytm-Observed Collections', formatINR(r.paytmObservedCollections), 'Observed'],
          ['Merchant-Declared Cash Sales', formatINR(r.merchantDeclaredSales), 'Merchant-declared'],
          ['Recorded Expenses', formatINR(r.recordedExpenses), 'Merchant-declared'],
          ['Known Liabilities', formatINR(r.knownLiabilitiesTotal), 'Merchant-declared'],
          ['Unknown Liabilities Count', String(r.unknownLiabilitiesCount), 'Unknown'],
          ['Record Completeness', `${r.recordCompletenessPct}%`, 'Merchant-declared'],
        ],
      };
    }

    if (reportType === 'reconciliation') {
      const rec = computeReconciliationSummary(filtered);
      return {
        headers: ['Reconciliation Metric', 'Count'],
        rows: [
          ['Total Records in Range', String(rec.totalRecords)],
          ['Matched Paytm-Observed', String(rec.matchedCount)],
          ['Needs Merchant Review', String(rec.needsReviewCount)],
          ['Possible Duplicates Flagged', String(rec.possibleDuplicateIds.length)],
          ['Unmatched / CSV / Other PSP', String(rec.unmatchedCount)],
        ],
      };
    }

    // transaction_classification or ca_summary
    return {
      headers: ['Date', 'Reference', 'Channel', 'Category', 'Amount', 'Provenance'],
      rows: filtered.slice(0, 50).map((t) => [
        t.date,
        t.reference,
        t.channel,
        t.category,
        formatINR(t.amount),
        t.provenance,
      ]),
    };
  }, [reportType, transactions, customers, expenses, liabilities, checklist, dateRange]);

  const handleExportCsv = () => {
    const objects = previewData.rows.map((r) => {
      const obj: Record<string, string> = {};
      previewData.headers.forEach((h, i) => {
        obj[h] = r[i] ?? '';
      });
      return obj;
    });
    exportToCsv(`${reportType}_${dateRange}.csv`, objects);
  };

  const handleExportPdf = () => {
    const label = REPORT_OPTIONS.find((o) => o.value === reportType)?.label ?? 'Report';
    exportToPdf(
      `${reportType}_${dateRange}.pdf`,
      `${label} — ${merchant.businessName}`,
      `Demo Prototype • Date filter: ${dateRange}`,
      previewData.headers,
      previewData.rows,
      'Disclaimer: Generated from local demo data. Does not constitute tax advice, GST filing, or credit underwriting.'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description="Preview and export client-side CSV and PDF reports from the shared demo dataset."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={previewData.rows.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#002970]" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={previewData.rows.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        }
      />

      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label
            htmlFor="report-type-select"
            className="block text-xs font-medium text-[#64748B] mb-1"
          >
            Select Report Type
          </label>
          <select
            id="report-type-select"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as ReportType)}
            className="px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg bg-white text-[#172B4D]"
          >
            {REPORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-[#64748B]">
          Active date filter: <strong className="text-[#172B4D]">{dateRange}</strong>
        </div>
      </div>

      {previewData.rows.length === 0 ? (
        <EmptyState
          title="No records for this report"
          description="Try selecting a wider date range in the top bar."
        />
      ) : (
        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#E5EAF1] text-xs text-[#64748B]">
                {previewData.headers.map((h) => (
                  <th key={h} className="py-2 pr-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1]">
              {previewData.rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 pr-4 tabular-nums">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
