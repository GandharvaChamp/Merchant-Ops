import React, { useState } from 'react';
import { useAppStore } from '../../store/appStore';
import { RecommendationStatus } from '../../schemas/transactionSchema';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';

const FILTERS: ('All' | RecommendationStatus)[] = [
  'All',
  'New',
  'Accepted',
  'In Progress',
  'Completed',
  'Dismissed',
];

const STATUS_TONE: Record<RecommendationStatus, 'info' | 'warning' | 'success' | 'neutral'> = {
  New: 'info',
  Accepted: 'info',
  'In Progress': 'warning',
  Completed: 'success',
  Dismissed: 'neutral',
};

export const RecommendationsPage: React.FC = () => {
  const recommendations = useAppStore((s) => s.recommendations);
  const updateRecommendationStatus = useAppStore(
    (s) => s.updateRecommendationStatus
  );
  const [filter, setFilter] = useState<'All' | RecommendationStatus>('All');
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});

  const visible =
    filter === 'All'
      ? recommendations
      : recommendations.filter((r) => r.status === filter);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recommendations"
        description="Track, accept, start, or dismiss operational recommendations."
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count =
            f === 'All'
              ? recommendations.length
              : recommendations.filter((r) => r.status === f).length;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                filter === f
                  ? 'bg-[#002970] text-white border-[#002970]'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:text-[#172B4D]'
              }`}
            >
              {f} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={`No ${filter.toLowerCase()} recommendations`}
          description="Select another status filter to view recommendations."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((rec) => (
            <div
              key={rec.id}
              className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 space-y-3"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[#172B4D]">{rec.title}</h3>
                    <StatusBadge
                      label={rec.status}
                      tone={STATUS_TONE[rec.status]}
                    />
                    <span className="text-[11px] text-[#64748B]">
                      Updated {rec.updatedAt}
                    </span>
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
                  {rec.status !== 'Accepted' && rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => updateRecommendationStatus(rec.id, 'Accepted')}
                      className="px-3 py-1.5 text-xs font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 cursor-pointer"
                    >
                      Accept
                    </button>
                  )}
                  {rec.status !== 'In Progress' && rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateRecommendationStatus(rec.id, 'In Progress')
                      }
                      className="px-3 py-1.5 text-xs font-medium bg-[#00B9F1] text-white rounded-lg hover:bg-sky-500 cursor-pointer"
                    >
                      In Progress
                    </button>
                  )}
                  {rec.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => updateRecommendationStatus(rec.id, 'Completed')}
                      className="px-3 py-1.5 text-xs font-medium bg-[#16A34A] text-white rounded-lg hover:bg-green-700 cursor-pointer"
                    >
                      Complete
                    </button>
                  )}
                  {rec.status !== 'Dismissed' && (
                    <button
                      type="button"
                      onClick={() => updateRecommendationStatus(rec.id, 'Dismissed')}
                      className="px-3 py-1.5 text-xs font-medium bg-white border border-[#E5EAF1] text-[#64748B] rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#E5EAF1]">
                <input
                  type="text"
                  value={feedbackDrafts[rec.id] ?? rec.feedback ?? ''}
                  onChange={(e) =>
                    setFeedbackDrafts((prev) => ({
                      ...prev,
                      [rec.id]: e.target.value,
                    }))
                  }
                  placeholder="Add merchant note or feedback..."
                  className="flex-1 px-3 py-1.5 text-xs border border-[#E5EAF1] rounded-lg focus:outline-none focus:border-[#00B9F1]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateRecommendationStatus(
                      rec.id,
                      rec.status,
                      feedbackDrafts[rec.id] ?? rec.feedback ?? ''
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-[#172B4D] rounded-lg hover:bg-slate-200 cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
