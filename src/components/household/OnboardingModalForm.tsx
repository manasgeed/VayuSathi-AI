// ============================================================
// src/components/household/OnboardingModalForm.tsx
// Household profile form body connecting location, commute & vulnerability inputs
// ============================================================

'use client';

import React, { useEffect, useState } from 'react';
import { HouseholdProfile } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { RotateCcw, Save, Users, X } from 'lucide-react';
import { VulnerabilitySection } from './VulnerabilitySection';
import { HomeCommuteSection } from './HomeCommuteSection';

interface OnboardingModalFormProps {
  onClose: () => void;
  currentProfile: HouseholdProfile;
  onSaveProfile: (updated: HouseholdProfile) => void;
  onResetDefault: () => void;
  t: Translations;
}

/**
 * Stateful form dialog body initialized freshly whenever OnboardingModal opens.
 */
export const OnboardingModalForm: React.FC<OnboardingModalFormProps> = ({
  onClose,
  currentProfile,
  onSaveProfile,
  onResetDefault,
  t,
}) => {
  const [form, setForm] = useState<HouseholdProfile>(() => ({ ...currentProfile }));

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      isCustomProfile: true,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#071B2B]/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.householdProfile}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-[#DCE8EE]"
      >
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#071B2B] to-[#0D2838] text-white flex items-center justify-between border-b border-cyan-500/20 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-[#14D4BD]/15 text-[#14D4BD] shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight truncate">{t.householdProfile}</h2>
              <p className="text-[11px] text-slate-300 truncate">
                Personalize air quality guidance for your family members, commute, and home.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close household profile modal"
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5">Household / Family Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="atmo-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#071B2B] mb-1.5">Total Family Members</label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={form.memberCount}
                  onChange={(e) => setForm({ ...form, memberCount: parseInt(e.target.value, 10) || 1 })}
                  className="atmo-input tabular-nums"
                  required
                />
              </div>
            </div>

            <VulnerabilitySection form={form} onChange={setForm} />
            <HomeCommuteSection form={form} onChange={setForm} />
          </div>

          <div className="px-5 sm:px-6 py-4 bg-[#F8FBFD] border-t border-[#DCE8EE] flex flex-wrap items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                onClose();
              }}
              className="atmo-btn-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Defaults
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button type="submit" className="atmo-btn-primary px-5">
                <Save className="w-3.5 h-3.5" />
                Save Preferences
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
