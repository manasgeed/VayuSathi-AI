'use client';

import React, { useState, useEffect } from 'react';
import {
  compareCommuteOptions,
  COMMUTE_MODES_DATA,
} from '@/lib/calculators/commute';
import { CommuteMode, HouseholdProfile } from '@/lib/store/household';
import { Translations, Language } from '@/lib/i18n';
import {
  Train,
  Car,
  Bike,
  Bus,
  Users,
  Footprints,
  Laptop,
  Leaf,
  ShieldCheck,
  TrendingDown,
  ArrowRight,
  Route,
} from 'lucide-react';

interface CommuteAssistantProps {
  currentProfile: HouseholdProfile;
  lang: Language;
  t: Translations;
}

export const CommuteAssistant: React.FC<CommuteAssistantProps> = ({
  currentProfile,
  lang: _lang,
  t,
}) => {
  const [currentMode, setCurrentMode] = useState<CommuteMode>(currentProfile.commuteMode);
  const [altMode, setAltMode] = useState<CommuteMode>(
    currentProfile.commuteMode === 'metro' ? 'wfh' : 'metro'
  );
  const [distanceKm, setDistanceKm] = useState<number>(currentProfile.commuteDistanceKm || 12);

  useEffect(() => {
    setCurrentMode(currentProfile.commuteMode);
    setAltMode(currentProfile.commuteMode === 'metro' ? 'wfh' : 'metro');
    setDistanceKm(currentProfile.commuteDistanceKm || 12);
  }, [currentProfile]);

  const comparison = compareCommuteOptions(currentMode, altMode, distanceKm);
  const isExposureLower =
    comparison.alternativeExposureMultiplier < comparison.currentExposureMultiplier;
  const isExposureHigher =
    comparison.alternativeExposureMultiplier > comparison.currentExposureMultiplier;
  const pctExposureChangeAbs =
    comparison.currentExposureMultiplier > 0
      ? Math.round(
          (Math.abs(comparison.currentExposureMultiplier - comparison.alternativeExposureMultiplier) /
            comparison.currentExposureMultiplier) *
            100
        )
      : 0;

  const getModeIcon = (mode: CommuteMode) => {
    switch (mode) {
      case 'car':
        return Car;
      case 'twoWheeler':
        return Bike;
      case 'metro':
        return Train;
      case 'bus':
        return Bus;
      case 'carpool':
        return Users;
      case 'walkCycle':
        return Footprints;
      case 'wfh':
        return Laptop;
    }
  };

  const CurrentIcon = getModeIcon(currentMode);
  const AltIcon = getModeIcon(altMode);

  return (
    <div className="space-y-6">
      {/* Configuration & Route Comparison Card */}
      <section aria-label="Clean Commute Optimizer" className="atmo-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E8F1F5] gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#071B2B]">
                {t.commute.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.commute.subtitle}</p>
            </div>
          </div>
          <span className="text-[11px] font-bold bg-[#F1F7F9] border border-[#DCE8EE] px-3 py-1.5 rounded-lg text-[#0D2838] self-start sm:self-auto">
            ARAI India Emission Benchmarks
          </span>
        </div>

        {/* Inputs */}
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
                value={distanceKm}
                onChange={(e) => setDistanceKm(parseFloat(e.target.value) || 1)}
                className="atmo-input tabular-nums"
              />
              <span className="text-xs text-slate-500 font-bold shrink-0">km</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[5, 12, 20, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistanceKm(d)}
                  className={`text-[10px] px-2.5 py-1 rounded-lg border transition-colors tabular-nums ${
                    distanceKm === d
                      ? 'bg-[#071B2B] text-[#14D4BD] border-[#071B2B] font-bold'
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
              value={currentMode}
              onChange={(e) => setCurrentMode(e.target.value as CommuteMode)}
              className="atmo-input"
            >
              {Object.keys(COMMUTE_MODES_DATA).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key as CommuteMode].name}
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
              value={altMode}
              onChange={(e) => setAltMode(e.target.value as CommuteMode)}
              className="atmo-input"
            >
              {Object.keys(COMMUTE_MODES_DATA).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key as CommuteMode].name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">Select comparison travel mode</p>
          </div>
        </div>

        {/* Route Mode Comparison Bridge */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
          {/* Current Mode Card */}
          <div className="p-4 rounded-xl bg-[#071B2B] text-white border border-slate-700 flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-white/10 text-slate-200 shrink-0">
              <CurrentIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Current Commute
              </div>
              <div className="text-xs font-bold text-white truncate">{comparison.currentMode.name}</div>
              <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
                {comparison.currentMonthlyCo2Kg} kg CO₂/mo • Exposure:{' '}
                <strong>{comparison.currentExposureMultiplier}x</strong>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="p-2 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 text-[#059669]">
              <ArrowRight className="w-4 h-4 rotate-90 md:rotate-0" />
            </div>
          </div>

          {/* Alternative Mode Card */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDFA] border border-[#10B981] flex items-center gap-3.5 shadow-sm">
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#059669] to-[#14D4BD] text-white shrink-0">
              <AltIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-[#047857] font-bold">
                {comparison.monthlyCo2SavedKg > 0 && !isExposureHigher
                  ? 'Cleaner Alternative'
                  : comparison.monthlyCo2SavedKg > 0
                  ? 'Lower-Carbon Alternative'
                  : 'Comparison Alternative'}
              </div>
              <div className="text-xs font-extrabold text-[#071B2B] truncate">
                {comparison.alternativeMode.name}
              </div>
              <div className="text-[11px] text-[#065F46] mt-0.5 tabular-nums">
                {comparison.alternativeMonthlyCo2Kg} kg CO₂/mo • Exposure:{' '}
                <strong>{comparison.alternativeExposureMultiplier}x</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Impact KPI Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/30">
            <div className="text-xs font-bold text-[#065F46] flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-[#10B981]" />
              {t.commute.co2Saved}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {comparison.monthlyCo2SavedKg}{' '}
              <span className="text-xs font-semibold text-[#047857]">kg/month</span>
            </div>
            <div className="text-[11px] text-[#065F46] mt-1 font-semibold tabular-nums">
              {comparison.pctCo2Reduction}% net emissions reduction
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-sky-50/80 border border-sky-200">
            <div className="text-xs font-bold text-[#0D2838] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
              {t.commute.pollutionExposure}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {isExposureLower ? (
                <>
                  {comparison.pctExposureReduction}%{' '}
                  <span className="text-xs font-semibold text-[#0284C7]">Lower Inhalation</span>
                </>
              ) : isExposureHigher ? (
                <>
                  +{pctExposureChangeAbs}%{' '}
                  <span className="text-xs font-semibold text-amber-700">Higher Inhalation</span>
                </>
              ) : (
                <>
                  0%{' '}
                  <span className="text-xs font-semibold text-slate-600">Equal Exposure</span>
                </>
              )}
            </div>
            <div className="text-[11px] text-sky-900 mt-1 font-semibold tabular-nums">
              {isExposureLower
                ? `Inhalation factor drops from ${comparison.currentExposureMultiplier}x to ${comparison.alternativeExposureMultiplier}x`
                : isExposureHigher
                ? `Alternative (${comparison.alternativeExposureMultiplier}x) exceeds ${comparison.currentMode.name} (${comparison.currentExposureMultiplier}x)`
                : `Maintains ${comparison.alternativeExposureMultiplier}x in-transit exposure factor`}
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-teal-50/70 border border-teal-200">
            <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-teal-600" />
              Annual Tree Sequestration Equiv.
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {comparison.annualEquivalentTrees}{' '}
              <span className="text-xs font-semibold text-teal-700">Mature Trees</span>
            </div>
            <div className="text-[11px] text-teal-800 mt-1 font-semibold">
              Equivalent carbon offset per year
            </div>
          </div>
        </div>

        {/* Practical Guidance */}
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

        {/* Assumptions Footnote */}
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
