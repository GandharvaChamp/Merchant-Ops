import React from 'react';
import { Provenance } from '../../schemas/merchantSchema';
import { ProvenanceLabel } from './ProvenanceLabel';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  provenance?: Provenance;
  delta?: string;
  deltaPositive?: boolean | null;
  icon?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  provenance,
  delta,
  deltaPositive,
  icon,
}) => {
  return (
    <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 flex flex-col justify-between gap-2 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[13px] font-medium text-[#64748B]">{title}</span>
        {icon && <span className="text-[#002970] opacity-80">{icon}</span>}
      </div>

      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-[22px] font-bold text-[#172B4D] tabular-nums tracking-tight">
          {value}
        </span>
        {delta && (
          <span
            className={`text-xs font-semibold tabular-nums ${
              deltaPositive === true
                ? 'text-[#16A34A]'
                : deltaPositive === false
                ? 'text-[#DC2626]'
                : 'text-[#64748B]'
            }`}
          >
            {delta}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {subtitle ? (
          <span className="text-xs text-[#64748B] truncate">{subtitle}</span>
        ) : (
          <span />
        )}
        {provenance && <ProvenanceLabel provenance={provenance} />}
      </div>
    </div>
  );
};
