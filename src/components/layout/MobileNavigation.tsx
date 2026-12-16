import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, Store } from 'lucide-react';
import { NAV_ITEMS } from './navItems';

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div
        className="fixed inset-0 bg-slate-900/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#E5EAF1] flex flex-col z-10">
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5EAF1]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#002970] flex items-center justify-center text-white">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-[#002970]">
                Merchant Ops
              </div>
              <div className="text-[11px] text-[#00B9F1]">Demo Prototype</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#64748B] hover:bg-slate-50 cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium ${
                    isActive
                      ? 'bg-sky-50 text-[#002970] border border-sky-200/70'
                      : 'text-[#64748B] hover:text-[#172B4D] hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
