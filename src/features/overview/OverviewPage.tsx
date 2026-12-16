import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  IndianRupee,
  CheckCircle2,
  Users,
  AlertTriangle,
  ArrowRight,
  FileSpreadsheet,
  MessageSquareText,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import {
  computeDailyTrend,
  computeMonthlyComparison,
  computeOverviewMetrics,
} from '../../services/analyticsService';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { ProvenanceLabel } from '../../components/common/ProvenanceLabel';
import { StatusBadge } from '../../components/common/StatusBadge';

export const OverviewPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const customers = useAppStore((s) => s.customers);
  const dateRange = useAppStore((s) => s.dateRange);

  const metrics = useMemo(
    () => computeOverviewMetrics(transactions, customers, dateRange),
    [transactions, customers, dateRange]
  );

  const dailyTrend = useMemo(
    () => computeDailyTrend(transactions, dateRange),
    [transactions, dateRange]
  );

  const monthlyComparison = useMemo(
    () => computeMonthlyComparison(transactions),
    [transactions]
  );

  const growthDelta =
    metrics.collectionGrowthPct === null
      ? undefined
      : `${metrics.collectionGrowthPct >= 0 ? '+' : ''}${metrics.collectionGrowthPct.toFixed(1)}% vs prior`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Overview"
        description={`Paytm-observed payment collections and merchant operations for ${metrics.dateRangeLabel}.`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              to="/records"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] hover:bg-slate-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#002970]" />
              Review Records
            </Link>
            <Link
              to="/assistant"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950"
            >
              <MessageSquareText className="w-4 h-4" />
              Ask Assistant
            </Link>
          </div>
        }
      />

      <div className="bg-sky-50/70 border border-sky-200 rounded-[10px] px-4 py-2.5 text-[12px] text-[#002970] flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Financial clarity:</strong> Paytm-observed UPI/QR collections
          are not total business sales, revenue, or profit.
        </span>
        <span className="text-[#64748B]">
          Declared cash sales ({formatINR(metrics.declaredCashSales)}) &amp; refunds (
          {formatINR(metrics.refundsAndReversals)}) tracked separately.
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Paytm-Observed Collections"
          value={formatINR(metrics.paytmObservedCollections)}
          subtitle={`${metrics.successfulCount} successful txns`}
          delta={growthDelta}
          deltaPositive={
            metrics.collectionGrowthPct === null
              ? null
              : metrics.collectionGrowthPct >= 0
          }
          provenance="Observed"
          icon={<IndianRupee className="w-4 h-4" />}
        />
        <MetricCard
          title="Average Transaction Value"
          value={formatINR(metrics.averageTransactionValue)}
          subtitle="Eligible successful Paytm txns"
          provenance="Observed"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <MetricCard
          title="Repeat Customer Rate"
          value={`${metrics.repeatCustomerRate.toFixed(1)}%`}
          subtitle={`${metrics.repeatCustomerCount} of ${metrics.totalActiveCustomers} active customers`}
          provenance="Observed"
          icon={<Users className="w-4 h-4" />}
        />
        <MetricCard
          title="Failed Payments"
          value={String(metrics.failedCount)}
          subtitle={`Refunds/reversals: ${formatINR(metrics.refundsAndReversals)}`}
          provenance="Observed"
          icon={<AlertTriangle className="w-4 h-4 text-[#F59E0B]" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[#172B4D]">Daily Collection Trend</h2>
              <p className="text-xs text-[#64748B]">
                Paytm-observed UPI/QR vs. merchant-declared cash
              </p>
            </div>
            <ProvenanceLabel provenance="Observed" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  labelStyle={{ color: '#172B4D', fontWeight: 600 }}
                />
                <Area
                  type="monotone"
                  dataKey="paytmCollections"
                  name="Paytm Observed"
                  stroke="#00B9F1"
                  fill="#00B9F1"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="cashDeclared"
                  name="Cash (Declared)"
                  stroke="#002970"
                  fill="#002970"
                  fillOpacity={0.08}
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[#172B4D]">Monthly Comparison</h2>
              <p className="text-xs text-[#64748B]">6-month Paytm vs. cash</p>
            </div>
            <ProvenanceLabel provenance="Observed" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" />
                <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => formatINR(value)} />
                <Bar dataKey="paytmCollections" name="Paytm Observed" fill="#002970" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cashDeclared" name="Cash (Declared)" fill="#00B9F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Evidence-backed insights & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <h2 className="text-[#172B4D] mb-3">Evidence-Backed Insights</h2>
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-[#F4F7FA] border border-[#E5EAF1] flex items-start justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-[#172B4D]">
                  Repeat customers drive steady basket value
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {metrics.repeatCustomerCount} repeat customers active in this period with {formatINR(metrics.averageTransactionValue)} average ticket.
                </p>
              </div>
              <StatusBadge label="Observed" tone="info" />
            </div>

            <div className="p-3 rounded-lg bg-[#F4F7FA] border border-[#E5EAF1] flex items-start justify-between gap-3">
              <div>
                <div className="text-[13px] font-semibold text-[#172B4D]">
                  {metrics.failedCount} failed payment attempts detected
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Most failures occur during evening peak hours (6 PM – 9 PM).
                </p>
              </div>
              <StatusBadge label="Actionable" tone="warning" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <h2 className="text-[#172B4D] mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              to="/growth"
              className="p-3 rounded-lg border border-[#E5EAF1] hover:border-[#00B9F1] flex items-center justify-between text-[13px] font-medium text-[#172B4D]"
            >
              <span>Inspect 14-day forecast</span>
              <ArrowRight className="w-4 h-4 text-[#00B9F1]" />
            </Link>
            <Link
              to="/readiness"
              className="p-3 rounded-lg border border-[#E5EAF1] hover:border-[#00B9F1] flex items-center justify-between text-[13px] font-medium text-[#172B4D]"
            >
              <span>Run ₹50,000 scenario</span>
              <ArrowRight className="w-4 h-4 text-[#00B9F1]" />
            </Link>
            <Link
              to="/records"
              className="p-3 rounded-lg border border-[#E5EAF1] hover:border-[#00B9F1] flex items-center justify-between text-[13px] font-medium text-[#172B4D]"
            >
              <span>Upload &amp; classify CSV</span>
              <ArrowRight className="w-4 h-4 text-[#00B9F1]" />
            </Link>
            <Link
              to="/reports"
              className="p-3 rounded-lg border border-[#E5EAF1] hover:border-[#00B9F1] flex items-center justify-between text-[13px] font-medium text-[#172B4D]"
            >
              <span>Export CA-ready summary</span>
              <ArrowRight className="w-4 h-4 text-[#00B9F1]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
