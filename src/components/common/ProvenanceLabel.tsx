import React from 'react';
import { Provenance } from '../../schemas/merchantSchema';

const PROVENANCE_STYLES: Record<Provenance, string> = {
  Observed: 'bg-sky-50 text-[#002970] border-sky-200',
  'Merchant-declared': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Estimated: 'bg-amber-50 text-amber-800 border-amber-200',
  Unknown: 'bg-slate-100 text-slate-600 border-slate-300',
};

export const ProvenanceLabel: React.FC<{
  provenance: Provenance;
  className?: string;
}> = ({ provenance, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${PROVENANCE_STYLES[provenance]} ${className}`}
      title={`Data provenance: ${provenance}`}
    >
      {provenance}
    </span>
  );
};
