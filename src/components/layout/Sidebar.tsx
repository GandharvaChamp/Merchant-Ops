import React from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navItems';
import { Store } from 'lucide-react';

export const Sidebar: React.FC = () => {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E5EAF1] z-30">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5EAF1]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#002970] flex items-center justify-center text-white">
            <Store className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[14px] font-bold text-[#002970] leading-tight">
              Merchant Ops
            </div>
            <div className="text-[11px] font-medium text-[#00B9F1]">
              Intelligence Demo
            </div>
          </div>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 rounded">
          Demo
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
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

      <div className="p-4 border-t border-[#E5EAF1] bg-slate-50/70">
        <div className="text-[11px] font-semibold text-[#172B4D]">
          Demo Prototype Notice
        </div>
        <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
          Simulated data &amp; local calculations only. Not connected to live Paytm systems.
        </p>
      </div>
    </aside>
  );
};
