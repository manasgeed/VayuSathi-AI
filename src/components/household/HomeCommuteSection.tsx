// ============================================================
// src/components/household/HomeCommuteSection.tsx
// Home purifier, traffic proximity, and primary commute configuration section
// ============================================================

'use client';

import React, { memo } from 'react';
import { CommuteMode, HouseholdProfile } from '@/lib/store/household';
import { Home, Navigation2 } from 'lucide-react';

interface HomeCommuteSectionProps {
  form: HouseholdProfile;
  onChange: (next: HouseholdProfile) => void;
}

/**
 * Renders commute routine and home indoor filtration fields inside OnboardingModalForm.
 */
export const HomeCommuteSection: React.FC<HomeCommuteSectionProps> = memo(
  function HomeCommuteSection({ form, onChange }) {
    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-[#071B2B] mb-1.5 flex items-center gap-1.5">
              <Navigation2 className="w-3.5 h-3.5 text-[#10B981]" />
              Primary Daily Commute Mode
            </label>
            <select
              value={form.commuteMode}
              onChange={(e) => onChange({ ...form, commuteMode: e.target.value as CommuteMode })}
              className="atmo-input"
            >
              <option value="twoWheeler">Two-Wheeler / Motorcycle (Highest PM2.5 exposure)</option>
              <option value="bus">Public Bus (Medium exposure)</option>
              <option value="metro">Metro / Local Train (Low road exposure)</option>
              <option value="car">Personal Car (AC recirculate)</option>
              <option value="carpool">Shared Cab / Carpool</option>
              <option value="walkCycle">Walk / Bicycle</option>
              <option value="wfh">Work from Home / Remote</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#071B2B] mb-1.5">One-Way Commute Distance (km)</label>
            <input
              type="number"
              min="0"
              max="80"
              value={form.commuteDistanceKm}
              onChange={(e) => onChange({ ...form, commuteDistanceKm: parseFloat(e.target.value) || 0 })}
              className="atmo-input tabular-nums"
            />
          </div>
        </div>

        <div className="p-4 bg-[#F6FAFC] rounded-xl border border-[#DCE8EE] space-y-3">
          <h3 className="text-[11px] font-extrabold text-[#0D2838] uppercase tracking-wider flex items-center gap-1.5">
            <Home className="w-4 h-4 text-[#10B981]" />
            Home & Indoor Filtration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-center gap-2 text-slate-700 font-medium p-2.5 rounded-lg bg-white border border-[#E2ECF1] cursor-pointer">
              <input
                type="checkbox"
                checked={form.homeCharacteristics.nearTrafficCorridor}
                onChange={(e) =>
                  onChange({
                    ...form,
                    homeCharacteristics: { ...form.homeCharacteristics, nearTrafficCorridor: e.target.checked },
                  })
                }
                className="accent-[#10B981]"
              />
              Within 100m of busy road / arterial highway
            </label>
            <label className="flex items-center gap-2 text-slate-700 font-medium p-2.5 rounded-lg bg-white border border-[#E2ECF1] cursor-pointer">
              <input
                type="checkbox"
                checked={form.homeCharacteristics.hasAirPurifier}
                onChange={(e) =>
                  onChange({
                    ...form,
                    homeCharacteristics: { ...form.homeCharacteristics, hasAirPurifier: e.target.checked },
                  })
                }
                className="accent-[#10B981]"
              />
              HEPA Air Purifier currently in home
            </label>
          </div>
        </div>
      </>
    );
  }
);
