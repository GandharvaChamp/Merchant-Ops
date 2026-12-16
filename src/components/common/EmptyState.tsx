import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  icon,
}) => {
  return (
    <div className="bg-white border border-dashed border-[#E5EAF1] rounded-[10px] p-8 text-center flex flex-col items-center justify-center gap-2">
      {icon && <div className="text-[#64748B] mb-1">{icon}</div>}
      <h3 className="text-[#172B4D]">{title}</h3>
      <p className="text-[13px] text-[#64748B] max-w-md">{description}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
};
