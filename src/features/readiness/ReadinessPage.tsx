import React, { useMemo } from 'react';
import { CheckSquare, Square, Info } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import {
  computeReadinessSummary,
  computeScenarioOutcomes,
} from '../../services/readinessService';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { ProvenanceLabel } from '../../components/common/ProvenanceLabel';

export const ReadinessPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const expenses = useAppStore((s) => s.expenses);
  const liabilities = useAppStore((s) => s.liabilities);
  const checklist = useAppStore((s) => s.checklist);
  const toggleChecklistItem = useAppStore((s) => s.toggleChecklistItem);
  const scenarioInputs = useAppStore((s) => s.scenarioInputs);
  const updateScenarioInputs = useAppStore((s) => s.updateScenarioInputs);

  const summary = useMemo(
    () => computeReadinessSummary(transactions, expenses, liabilities, checklist),
    [transactions, expenses, liabilities, checklist]
  );

  const outcomes = useMemo(
    () => computeScenarioOutcomes(scenarioInputs),
    [scenarioInputs]
  );

  const handleNumberChange = (
    field: keyof typeof scenarioInputs,
    raw: string,
    min = 0,
    max = 10000000
  ) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    updateScenarioInputs({ [field]: Math.min(Math.max(parsed, min), max) });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Financial Readiness"
        description="Record completeness indicator, known liabilities, and illustrative business scenario simulator."
      />

      <div className="bg-amber-50 border border-amber-200 rounded-[10px] px-4 py-2.5 text-[12px] text-amber-900 flex items-center gap-2">
        <Info className="w-4 h-4 shrink-0" />
        <span>
          <strong>Illustrative indicator only:</strong> Record completeness does
          not represent a credit score, loan approval, or guaranteed affordability.
        </span>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Paytm-Observed Collections"
          value={formatINR(summary.paytmObservedCollections)}
          subtitle="All-time demo Paytm UPI/QR"
          provenance="Observed"
        />
        <MetricCard
          title="Merchant-Declared Cash Sales"
          value={formatINR(summary.merchantDeclaredSales)}
          subtitle="Logged cash register totals"
          provenance="Merchant-declared"
        />
        <MetricCard
          title="Recorded Expenses"
          value={formatINR(summary.recordedExpenses)}
          subtitle={`${expenses.length} expense entries`}
          provenance="Merchant-declared"
        />
        <MetricCard
          title="Record Completeness"
          value={`${summary.recordCompletenessPct}%`}
          subtitle={`${summary.checklistCompleted}/${summary.checklistTotal} items • ${summary.unknownLiabilitiesCount} unknown liability`}
          provenance="Merchant-declared"
        />
      </div>

      {/* Checklist & Liabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <h2 className="text-[#172B4D] mb-1">Financial Record Checklist</h2>
          <p className="text-xs text-[#64748B] mb-3">
            Mark items complete as you organize supplier, rent, utility, and loan records.
          </p>
          <div className="space-y-2.5">
            {checklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChecklistItem(item.id)}
                className="w-full text-left p-3 rounded-lg border border-[#E5EAF1] hover:bg-slate-50 flex items-start gap-3 cursor-pointer"
              >
                {item.completed ? (
                  <CheckSquare className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[13px] font-medium ${
                        item.completed
                          ? 'text-[#172B4D]'
                          : 'text-[#172B4D]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <ProvenanceLabel provenance={item.provenance} />
                  </div>
                  {item.notes && (
                    <p className="text-xs text-[#64748B] mt-0.5">{item.notes}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <h2 className="text-[#172B4D] mb-1">Known &amp; Unknown Liabilities</h2>
          <p className="text-xs text-[#64748B] mb-3">
            Missing balances are shown as Unknown rather than treated as ₹0.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E5EAF1] text-[#64748B] text-xs">
                  <th className="py-2 pr-3 font-medium">Lender / Supplier</th>
                  <th className="py-2 pr-3 font-medium">Type</th>
                  <th className="py-2 pr-3 font-medium">Outstanding</th>
                  <th className="py-2 font-medium">Provenance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1]">
                {liabilities.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-medium text-[#172B4D]">
                      {l.lenderOrSupplier}
                    </td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{l.type}</td>
                    <td className="py-2.5 pr-3 tabular-nums font-semibold">
                      {l.outstandingAmount === null ? (
                        <span className="text-[#64748B] italic">Unknown</span>
                      ) : (
                        formatINR(l.outstandingAmount)
                      )}
                    </td>
                    <td className="py-2.5">
                      <ProvenanceLabel provenance={l.provenance} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Scenario Simulator */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <div>
            <h2 className="text-[#172B4D]">
              Illustrative Business Scenario Simulator
            </h2>
            <p className="text-xs text-[#64748B]">
              Default example: ₹50,000 inventory purchase. Adjust inputs to see
              deterministic Conservative (-20% collections, +10% costs), Expected,
              and Optimistic (+20% collections, -5% costs) outcomes.
            </p>
          </div>
          <ProvenanceLabel provenance="Estimated" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Investment Amount (₹)
            </label>
            <input
              type="number"
              min={0}
              value={scenarioInputs.investmentAmount}
              onChange={(e) =>
                handleNumberChange('investmentAmount', e.target.value)
              }
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Expected Additional Collections (₹)
            </label>
            <input
              type="number"
              min={0}
              value={scenarioInputs.expectedAdditionalCollections}
              onChange={(e) =>
                handleNumberChange('expectedAdditionalCollections', e.target.value)
              }
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Estimated Costs (₹)
            </label>
            <input
              type="number"
              min={0}
              value={scenarioInputs.estimatedCosts}
              onChange={(e) =>
                handleNumberChange('estimatedCosts', e.target.value)
              }
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1] tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Duration (Months)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={scenarioInputs.durationMonths}
              onChange={(e) =>
                handleNumberChange('durationMonths', e.target.value, 1, 24)
              }
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1] tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {outcomes.map((o) => (
            <div
              key={o.label}
              className="p-4 rounded-lg border border-[#E5EAF1] bg-[#F4F7FA]/60 space-y-2"
            >
              <div className="text-[14px] font-semibold text-[#002970]">
                {o.label} Case
              </div>
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Projected Collections:</span>
                <span className="font-semibold text-[#172B4D] tabular-nums">
                  {formatINR(o.projectedCollections)}
                </span>
              </div>
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Estimated Costs:</span>
                <span className="font-semibold text-[#172B4D] tabular-nums">
                  {formatINR(o.estimatedCosts)}
                </span>
              </div>
              <div className="text-xs text-[#64748B] flex justify-between pt-1 border-t border-[#E5EAF1]">
                <span>Net Operating Gain:</span>
                <span
                  className={`font-bold tabular-nums ${
                    o.netOperatingGain >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {formatINR(o.netOperatingGain)}
                </span>
              </div>
              <div className="text-xs text-[#64748B] flex justify-between">
                <span>Net Cash After Investment:</span>
                <span className="font-semibold text-[#172B4D] tabular-nums">
                  {formatINR(o.netCashAfterInvestment)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
