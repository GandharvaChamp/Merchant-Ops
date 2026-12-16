import React, { useState } from 'react';
import { RotateCcw, Save, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { PageHeader } from '../../components/common/PageHeader';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { StatusBadge } from '../../components/common/StatusBadge';

export const SettingsPage: React.FC = () => {
  const merchant = useAppStore((s) => s.merchant);
  const updateMerchantProfile = useAppStore((s) => s.updateMerchantProfile);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  const [businessName, setBusinessName] = useState(merchant.businessName);
  const [ownerName, setOwnerName] = useState(merchant.ownerName);
  const [category, setCategory] = useState(merchant.category);
  const [location, setLocation] = useState(merchant.location);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMerchantProfile({
      businessName: businessName.trim() || merchant.businessName,
      ownerName: ownerName.trim() || merchant.ownerName,
      category: category.trim() || merchant.category,
      location: location.trim() || merchant.location,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmResetOpen(false);
    setBusinessName('Sharma General Store');
    setOwnerName('Rajesh Sharma');
    setCategory('Grocery & Retail');
    setLocation('Mumbai, Maharashtra');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Manage demo merchant profile, notification preferences, and local demo state."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 space-y-3"
        >
          <h2 className="text-[#172B4D]">Merchant Profile (Demo)</h2>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Business Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">
              Owner Name
            </label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#64748B] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-[13px] border border-[#E5EAF1] rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#002970] text-white rounded-lg hover:bg-blue-950 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs text-[#16A34A] font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Saved to localStorage
              </span>
            )}
          </div>
        </form>

        <div className="space-y-4">
          <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 space-y-3">
            <h2 className="text-[#172B4D]">Data Source &amp; Privacy Status</h2>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#64748B]">Paytm Live API</span>
              <StatusBadge label="Not Connected (Demo)" tone="neutral" />
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#64748B]">Local Persistence</span>
              <StatusBadge label="Browser localStorage" tone="info" />
            </div>
            <p className="text-xs text-[#64748B]">
              All data stays in your browser. No external servers, LLMs, or live
              banking feeds are connected.
            </p>
          </div>

          <div className="bg-white border border-[#E5EAF1] rounded-[10px] p-4 space-y-3">
            <h2 className="text-[#172B4D]">Reset Demo Data</h2>
            <p className="text-xs text-[#64748B]">
              Restore Sharma General Store&apos;s original 6-month synthetic dataset,
              checklist, recommendations, and scenario inputs.
            </p>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium bg-[#DC2626] text-white rounded-lg hover:bg-red-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Demo Data?"
        description="This will clear any imported CSVs, classification edits, checklist updates, and profile changes, restoring the original Sharma General Store demo dataset."
        confirmLabel="Reset Data"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
