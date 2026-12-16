import React, { useState } from 'react';
import { Bell, Calendar, Menu, Store, User } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { DateRangePreset } from '../../utils/date';
import { Link } from 'react-router-dom';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const DATE_OPTIONS: { value: DateRangePreset; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '6m', label: 'Last 6 months' },
  { value: 'all', label: 'All demo data' },
];

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const merchant = useAppStore((s) => s.merchant);
  const dateRange = useAppStore((s) => s.dateRange);
  const setDateRange = useAppStore((s) => s.setDateRange);
  const [showNotif, setShowNotif] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-[#E5EAF1] px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-[#E5EAF1] text-[#172B4D] hover:bg-slate-50 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Store className="w-4 h-4 text-[#002970] shrink-0 hidden sm:block" />
          <div className="truncate">
            <div className="text-[13px] font-semibold text-[#172B4D] truncate">
              {merchant.businessName}
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {merchant.category} • {merchant.location}
            </div>
          </div>
          <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-sky-50 text-[#002970] border border-sky-200">
            {merchant.environmentLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-1.5 bg-[#F4F7FA] border border-[#E5EAF1] rounded-lg px-2.5 py-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
          <label htmlFor="global-date-range" className="sr-only">
            Date range filter
          </label>
          <select
            id="global-date-range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangePreset)}
            className="bg-transparent text-[12px] font-medium text-[#172B4D] focus:outline-none cursor-pointer"
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotif((prev) => !prev)}
            className="p-2 rounded-lg border border-[#E5EAF1] text-[#64748B] hover:text-[#172B4D] hover:bg-slate-50 relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00B9F1]" />
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E5EAF1] rounded-xl shadow-lg p-3 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5EAF1]">
                <span className="text-xs font-semibold text-[#172B4D]">
                  Demo Notifications
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotif(false)}
                  className="text-[11px] text-[#00B9F1] hover:underline cursor-pointer"
                >
                  Close
                </button>
              </div>
              <ul className="mt-2 space-y-2 text-xs text-[#64748B]">
                <li className="p-2 rounded-lg bg-slate-50">
                  2 transactions in <strong className="text-[#172B4D]">Tax &amp; Records</strong> are marked <em>Needs review</em>.
                </li>
                <li className="p-2 rounded-lg bg-slate-50">
                  Equipment EMI balance is <strong className="text-[#172B4D]">Unknown</strong> in Financial Readiness.
                </li>
              </ul>
            </div>
          )}
        </div>

        <Link
          to="/settings"
          className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg border border-[#E5EAF1] hover:bg-slate-50"
          title="Merchant Settings"
        >
          <div className="w-6 h-6 rounded-full bg-[#002970] text-white flex items-center justify-center">
            <User className="w-3.5 h-3.5" />
          </div>
          <span className="hidden sm:inline text-[12px] font-medium text-[#172B4D]">
            {merchant.ownerName.split(' ')[0]}
          </span>
        </Link>
      </div>
    </header>
  );
};
