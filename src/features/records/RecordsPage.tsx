import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Download, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { computeReconciliationSummary } from '../../services/reconciliationService';
import { buildTransactionFromCsvRow } from '../../services/classificationService';
import { exportToCsv, exportToPdf } from '../../services/reportService';
import { csvRowSchema, CsvImportRow } from '../../schemas/importSchema';
import { RecordCategory } from '../../schemas/transactionSchema';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProvenanceLabel } from '../../components/common/ProvenanceLabel';

const CATEGORIES: RecordCategory[] = [
  'Business sale',
  'Personal transfer',
  'Refund',
  'Loan inflow',
  'Expense',
  'Other',
  'Needs review',
];

const SAMPLE_CSV_ROWS = [
  {
    date: '2026-12-15',
    reference: 'CSV-1001',
    amount: 1850,
    description: 'Grocery sale counter 2',
    channel: 'Other PSP',
    status: 'SUCCESS',
  },
  {
    date: '2026-12-15',
    reference: 'CSV-1002',
    amount: 5000,
    description: 'Personal family transfer from brother',
    channel: 'Bank Transfer',
    status: 'SUCCESS',
  },
  {
    date: '2026-12-14',
    reference: 'CSV-1003',
    amount: -320,
    description: 'Refund for damaged oil tin',
    channel: 'Other PSP',
    status: 'REFUNDED',
  },
];

export const RecordsPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const addImportedTransactions = useAppStore((s) => s.addImportedTransactions);
  const updateTransactionCategory = useAppStore(
    (s) => s.updateTransactionCategory
  );

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [csvPreview, setCsvPreview] = useState<CsvImportRow[]>([]);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const reconciliation = useMemo(
    () => computeReconciliationSummary(transactions),
    [transactions]
  );

  const filteredTxns = useMemo(() => {
    const list =
      categoryFilter === 'ALL'
        ? transactions
        : transactions.filter((t) => t.category === categoryFilter);
    return list.slice(0, 60);
  }, [transactions, categoryFilter]);

  const handleDownloadSampleCsv = () => {
    exportToCsv('sample_merchant_records.csv', SAMPLE_CSV_ROWS);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvErrors([]);
    setImportSuccess(null);

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const valid: CsvImportRow[] = [];
        const errors: string[] = [];

        results.data.forEach((raw, idx) => {
          const parsed = csvRowSchema.safeParse({
            date: (raw.date ?? '').trim(),
            reference: (raw.reference ?? '').trim(),
            amount: Number(raw.amount),
            description: (raw.description ?? '').trim(),
            channel: raw.channel?.trim(),
            status: raw.status?.trim(),
          });

          if (parsed.success) {
            valid.push(parsed.data);
          } else {
            errors.push(
              `Row ${idx + 1}: ${parsed.error.issues
                .map((i) => i.message)
                .join(', ')}`
            );
          }
        });

        setCsvPreview(valid);
        setCsvErrors(errors);
      },
      error: (err) => {
        setCsvErrors([`Failed to parse CSV: ${err.message}`]);
      },
    });
  };

  const handleConfirmImport = () => {
    if (csvPreview.length === 0) return;
    const built = csvPreview.map((row, idx) =>
      buildTransactionFromCsvRow(row, idx)
    );
    addImportedTransactions(built);
    setImportSuccess(`Imported ${built.length} record(s) and ran rule-based classification.`);
    setCsvPreview([]);
  };

  const handleExportCaPdf = () => {
    const rows = transactions.slice(0, 40).map((t) => [
      t.date,
      t.reference,
      t.channel,
      t.category,
      formatINR(t.amount),
      t.provenance,
    ]);
    exportToPdf(
      'CA_Ready_Records_Summary_Demo.pdf',
      'CA-Ready Records Summary (Demo Prototype)',
      'Sharma General Store • Generated from local demo & imported records',
      ['Date', 'Reference', 'Channel', 'Category', 'Amount', 'Provenance'],
      rows,
      'Disclaimer: This summary is for informational recordkeeping only. It does not constitute GST determination, tax advice, or legal filing. Review with a qualified Chartered Accountant.'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tax & Records Intelligence"
        description="Upload CSV records, review rule-based classifications, reconcile duplicates, and export CA-ready summaries."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#002970]" />
              Sample CSV
            </button>
            <button
              type="button"
              onClick={handleExportCaPdf}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CA-Ready PDF
            </button>
          </div>
        }
      />

      {/* GST Awareness Notice */}
      <div className="bg-sky-50/70 border border-sky-200 rounded-[10px] p-3.5 text-[12px] text-[#002970]">
        <strong>GST &amp; Recordkeeping Notice:</strong> GST aggregate turnover is
        not equivalent to Paytm UPI collections. Paytm-observed transactions alone
        cannot determine taxable turnover or GST liability because cash sales,
        other PSPs, personal transfers, and refunds must be accounted for. This
        prototype does not provide tax advice or GST filing.
      </div>

      {/* Reconciliation Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Matched Paytm Records"
          value={String(reconciliation.matchedCount)}
          subtitle={`Out of ${reconciliation.totalRecords} total`}
          provenance="Observed"
        />
        <MetricCard
          title="Needs Merchant Review"
          value={String(reconciliation.needsReviewCount)}
          subtitle="Flagged for category check"
          provenance="Estimated"
        />
        <MetricCard
          title="Possible Duplicates"
          value={String(reconciliation.possibleDuplicateIds.length)}
          subtitle="Same date, amount & ref"
          provenance="Observed"
        />
        <MetricCard
          title="Unmatched / CSV / Other PSP"
          value={String(reconciliation.unmatchedCount)}
          subtitle="Non-Paytm or imported rows"
          provenance="Merchant-declared"
        />
      </div>

      {/* CSV Uploader */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-[#172B4D]">Import CSV Records</h2>
            <p className="text-xs text-[#64748B]">
              Required columns: <code>date</code> (YYYY-MM-DD),{' '}
              <code>reference</code>, <code>amount</code>, <code>description</code>.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium bg-[#00B9F1] text-white rounded-lg hover:bg-sky-500 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Upload CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {csvErrors.length > 0 && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#DC2626] space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Validation Errors
            </div>
            {csvErrors.map((err, i) => (
              <div key={i}>{err}</div>
            ))}
          </div>
        )}

        {importSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-[#16A34A] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {importSuccess}
          </div>
        )}

        {csvPreview.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#172B4D]">
                Preview ({csvPreview.length} valid rows)
              </span>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-3 py-1.5 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-green-700 cursor-pointer"
              >
                Import {csvPreview.length} Records
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Classification & Records Table */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-[#172B4D]">Transaction Classifications</h2>
            <p className="text-xs text-[#64748B]">
              Showing latest {filteredTxns.length} records. Correct any category below.
            </p>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 text-[13px] border border-[#E5EAF1] rounded-lg bg-white text-[#172B4D]"
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#E5EAF1] text-xs text-[#64748B]">
                <th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 pr-3 font-medium">Reference</th>
                <th className="py-2 pr-3 font-medium">Description</th>
                <th className="py-2 pr-3 font-medium">Amount</th>
                <th className="py-2 pr-3 font-medium">Provenance</th>
                <th className="py-2 pr-3 font-medium">Confidence</th>
                <th className="py-2 font-medium">Category (Editable)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1]">
              {filteredTxns.map((t) => {
                const isDup = reconciliation.possibleDuplicateIds.includes(t.id);
                return (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-3 whitespace-nowrap tabular-nums">
                      {t.date}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs">
                      {t.reference}
                      {isDup && (
                        <StatusBadge
                          label="Possible Duplicate"
                          tone="warning"
                          className="ml-1.5"
                        />
                      )}
                    </td>
                    <td className="py-2.5 pr-3 max-w-xs truncate" title={t.description}>
                      {t.description}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold tabular-nums whitespace-nowrap">
                      {formatINR(t.amount)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <ProvenanceLabel provenance={t.provenance} />
                    </td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge
                        label={t.classificationConfidence}
                        tone={
                          t.classificationConfidence === 'High'
                            ? 'success'
                            : t.classificationConfidence === 'Medium'
                            ? 'warning'
                            : 'danger'
                        }
                      />
                    </td>
                    <td className="py-2.5">
                      <select
                        value={t.category}
                        onChange={(e) =>
                          updateTransactionCategory(
                            t.id,
                            e.target.value as RecordCategory
                          )
                        }
                        className="px-2 py-1 text-xs border border-[#E5EAF1] rounded bg-white text-[#172B4D]"
                        aria-label={`Category for ${t.reference}`}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
