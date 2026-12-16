import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAppStore } from '../../store/appStore';
import { computeDeterministicForecast } from '../../services/forecastService';
import { computeDayOfWeekBreakdown } from '../../services/analyticsService';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/common/PageHeader';
import { MetricCard } from '../../components/common/MetricCard';
import { ProvenanceLabel } from '../../components/common/ProvenanceLabel';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RecommendationStatus } from '../../schemas/transactionSchema';

const STATUS_TONE: Record<RecommendationStatus, 'info' | 'warning' | 'success' | 'neutral'> = {
  New: 'info',
  Accepted: 'info',
  'In Progress': 'warning',
  Completed: 'success',
  Dismissed: 'neutral',
};

export const GrowthPage: React.FC = () => {
  const transactions = useAppStore((s) => s.transactions);
  const dateRange = useAppStore((s) => s.dateRange);
  const recommendations = useAppStore((s) => s.recommendations);
  const updateRecommendationStatus = useAppStore(
    (s) => s.updateRecommendationStatus
  );

  const forecast = useMemo(
    () => computeDeterministicForecast(transactions, 14),
    [transactions]
  );

  const dowBreakdown = useMemo(
    () => computeDayOfWeekBreakdown(transactions, dateRange),
    [transactions, dateRange]
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Growth Intelligence"
        description="Deterministic 14-day collection forecast and evidence-backed growth recommendations."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Conservative (14-Day Estimate)"
          value={formatINR(forecast.conservativeTotal)}
          subtitle="-15% variance band"
          provenance="Estimated"
        />
        <MetricCard
          title="Expected (14-Day Estimate)"
          value={formatINR(forecast.expectedTotal)}
          subtitle={`Based on ${forecast.historicalDaysUsed} observed days`}
          provenance="Estimated"
        />
        <MetricCard
          title="Optimistic (14-Day Estimate)"
          value={formatINR(forecast.optimisticTotal)}
          subtitle="+15% variance band"
          provenance="Estimated"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[#172B4D]">14-Day Collection Forecast</h2>
              <p className="text-xs text-[#64748B]">
                Estimates only — not guarantees
              </p>
            </div>
            <ProvenanceLabel provenance="Estimated" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast.points}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => formatINR(value)} />
                <Line
                  type="monotone"
                  dataKey="optimistic"
                  name="Optimistic"
                  stroke="#16A34A"
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="expected"
                  name="Expected"
                  stroke="#002970"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="conservative"
                  name="Conservative"
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[#172B4D]">Day-of-Week Average</h2>
              <p className="text-xs text-[#64748B]">Paytm-observed collections</p>
            </div>
            <ProvenanceLabel provenance="Observed" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dowBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5EAF1" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => formatINR(value)} />
                <Bar
                  dataKey="averageCollection"
                  name="Avg Daily Collection"
                  fill="#00B9F1"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Forecast Assumptions */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
        <h3 className="text-[#172B4D] mb-1">Forecast Method &amp; Limitations</h3>
        <p className="text-[13px] text-[#64748B]">{forecast.methodDescription}</p>
        <ul className="mt-2 list-disc list-inside text-xs text-[#64748B] space-y-1">
          {forecast.limitations.map((lim, i) => (
            <li key={i}>{lim}</li>
          ))}
        </ul>
      </div>

      {/* Growth Recommendations */}
      <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4">
        <h2 className="text-[#172B4D] mb-3">Growth Recommendations</h2>
        <div className="space-y-3">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-4 rounded-lg border border-[#E5EAF1] bg-[#F4F7FA]/50 flex flex-col md:flex-row md:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14px] font-semibold text-[#172B4D]">
                    {rec.title}
                  </span>
                  <StatusBadge
                    label={rec.status}
                    tone={STATUS_TONE[rec.status]}
                  />
                </div>
                <p className="text-xs text-[#64748B]">
                  <strong>Evidence:</strong> {rec.evidence}
                </p>
                <p className="text-xs text-[#172B4D]">
                  <strong>Suggested action:</strong> {rec.suggestedAction}
                </p>
                <p className="text-xs font-medium text-[#002970]">
                  {rec.impactEstimate}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {rec.status === 'New' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateRecommendationStatus(rec.id, 'Accepted')}
                      className="px-3 py-1.5 text-xs font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => updateRecommendationStatus(rec.id, 'Dismissed')}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-[#E5EAF1] text-[#64748B] rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </>
                )}
                {rec.status === 'Accepted' && (
                  <button
                    type="button"
                    onClick={() => updateRecommendationStatus(rec.id, 'In Progress')}
                    className="px-3 py-1.5 text-xs font-medium bg-[#00B9F1] text-white rounded-lg hover:bg-sky-500 cursor-pointer"
                  >
                    Start
                  </button>
                )}
                {rec.status === 'In Progress' && (
                  <button
                    type="button"
                    onClick={() => updateRecommendationStatus(rec.id, 'Completed')}
                    className="px-3 py-1.5 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-green-700 cursor-pointer"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
