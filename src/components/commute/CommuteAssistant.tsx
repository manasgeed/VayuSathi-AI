// ============================================================
// src/components/commute/CommuteAssistant.tsx
// Multi-modal Indian urban commute CO2 and inhalation comparison module
// ============================================================

'use client';

import React, { useState } from 'react';
import { compareCommuteOptions, COMMUTE_MODES_DATA } from '@/lib/calculators/commute';
import { CommuteMode, HouseholdProfile } from '@/lib/store/household';
import { Language, Translations } from '@/lib/i18n';
import { Route } from 'lucide-react';
import { CommuteMetricsCards } from './CommuteMetricsCards';

interface CommuteAssistantProps {
  currentProfile: HouseholdProfile;
  lang: Language;
  t: Translations;
}

interface CommuteSelectionOverride {
  profileKey: string;
  currentMode: CommuteMode;
  altMode: CommuteMode;
  distanceKm: number;
}

/**
 * Interactive ARAI commute carbon and exposure comparison planner.
 */
export const CommuteAssistant: React.FC<CommuteAssistantProps> = ({
  currentProfile,
  lang: _lang,
  t,
}) => {
  const profileKey = `${currentProfile.id}-${currentProfile.commuteMode}-${currentProfile.commuteDistanceKm}`;
  const defaultCurrentMode = currentProfile.commuteMode;
  const defaultAltMode: CommuteMode = defaultCurrentMode === 'metro' ? 'wfh' : 'metro';
  const defaultDistanceKm = currentProfile.commuteDistanceKm || 12;

  const [override, setOverride] = useState<CommuteSelectionOverride | null>(null);

  const active =
    override && override.profileKey === profileKey
      ? override
      : {
          profileKey,
          currentMode: defaultCurrentMode,
          altMode: defaultAltMode,
          distanceKm: defaultDistanceKm,
        };

  const updateSelection = (patch: Partial<Omit<CommuteSelectionOverride, 'profileKey'>>) => {
    setOverride({
      ...active,
      ...patch,
      profileKey,
    });
  };

  const comparison = compareCommuteOptions(active.currentMode, active.altMode, active.distanceKm);

  return (
    <div className="space-y-6">
      <section aria-label="Clean Commute Optimizer" className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">{t.commute.title}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.commute.subtitle}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold bg-[#F1F7F9] border border-[#DCE8EE] px-3 py-1.5 rounded-lg text-[#0D2838] self-start sm:self-auto">
            ARAI India Emission Benchmarks
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <label htmlFor="commute-distance-input" className="block text-xs font-bold text-[#071B2B]">
              {t.commute.distance}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="commute-distance-input"
                type="number"
                min="1"
                max="80"
                value={active.distanceKm}
                onChange={(e) =>
                  updateSelection({ distanceKm: Math.max(1, parseInt(e.target.value, 10) || 1) })
                }
                className="atmo-input tabular-nums"
              />
              <span className="text-xs text-slate-500 font-bold shrink-0">km</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[5, 12, 20, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => updateSelection({ distanceKm: d })}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border transition-colors tabular-nums ${
                    active.distanceKm === d
                      ? 'bg-[#071B2B] text-white border-[#071B2B] font-bold'
                      : 'bg-white text-slate-600 border-[#C8DBE4] hover:border-[#10B981]'
                  }`}
                >
                  {d}km
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <label htmlFor="commute-current-mode" className="block text-xs font-bold text-[#071B2B]">
              {t.commute.currentMode}
            </label>
            <select
              id="commute-current-mode"
              value={active.currentMode}
              onChange={(e) => updateSelection({ currentMode: e.target.value as CommuteMode })}
              className="atmo-input"
            >
              {(Object.keys(COMMUTE_MODES_DATA) as CommuteMode[]).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key].name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">Baseline monthly commute footprint</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#E2ECF1] space-y-2">
            <label htmlFor="commute-alt-mode" className="block text-xs font-bold text-[#071B2B]">
              {t.commute.alternativeMode}
            </label>
            <select
              id="commute-alt-mode"
              value={active.altMode}
              onChange={(e) => updateSelection({ altMode: e.target.value as CommuteMode })}
              className="atmo-input"
            >
              {(Object.keys(COMMUTE_MODES_DATA) as CommuteMode[]).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key].name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">Select comparison travel mode</p>
          </div>
        </div>

        <CommuteMetricsCards
          currentMode={active.currentMode}
          altMode={active.altMode}
          comparison={comparison}
          t={t}
        />

        <div className="mt-6 space-y-2.5">
          <div className="text-xs font-extrabold text-[#071B2B] uppercase tracking-wider">
            Practical Commute Optimization Strategies
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {comparison.practicalGuidance.map((guide, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE] text-xs text-slate-700 leading-relaxed flex items-start gap-2.5"
              >
                <div className="w-2 h-2 rounded-full bg-[#10B981] mt-1.5 shrink-0" />
                <span>{guide}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#E8F1F5] text-[11px] text-slate-500 leading-relaxed space-y-0.5">
          <div className="font-bold text-[#071B2B]">{t.commute.assumptionsNote}</div>
          {comparison.assumptions.map((assump, idx) => (
            <div key={idx}>• {assump}</div>
          ))}
        </div>
      </section>
    </div>
  );
};
