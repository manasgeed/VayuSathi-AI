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
    currentProfile.commuteMode === 'metro' ? 'bus' : 'metro'
  );
  const [distanceKm, setDistanceKm] = useState<number>(currentProfile.commuteDistanceKm || 12);

  useEffect(() => {
    setCurrentMode(currentProfile.commuteMode);
    setAltMode(currentProfile.commuteMode === 'metro' ? 'bus' : 'metro');
    setDistanceKm(currentProfile.commuteDistanceKm || 12);
  }, [currentProfile]);

  const comparison = compareCommuteOptions(currentMode, altMode, distanceKm);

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
      {/* Configuration & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Leaf className="w-5 h-5 text-emerald-600" />
              {t.commute.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.commute.subtitle}</p>
          </div>
          <span className="text-xs bg-slate-50 border border-slate-200 px-3 py-1 rounded-md text-slate-600 self-start sm:self-auto font-medium">
            ARAI India Emission Benchmarks
          </span>
        </div>

        {/* Inputs */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.commute.distance}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="80"
                value={distanceKm}
                onChange={(e) => setDistanceKm(parseFloat(e.target.value) || 1)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-xs text-slate-500 font-medium">km</span>
            </div>
            <div className="flex gap-1.5 mt-2">
              {[5, 12, 20, 30].map((d) => (
                <button
                  key={d}
                  onClick={() => setDistanceKm(d)}
                  className={`text-[10px] px-2 py-0.5 rounded border ${
                    distanceKm === d
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {d}km
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.commute.currentMode}
            </label>
            <select
              value={currentMode}
              onChange={(e) => setCurrentMode(e.target.value as CommuteMode)}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {Object.keys(COMMUTE_MODES_DATA).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key as CommuteMode].name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.commute.alternativeMode}
            </label>
            <select
              value={altMode}
              onChange={(e) => setAltMode(e.target.value as CommuteMode)}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {Object.keys(COMMUTE_MODES_DATA).map((key) => (
                <option key={key} value={key}>
                  {COMMUTE_MODES_DATA[key as CommuteMode].name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Comparison Visual */}
        <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-200 text-slate-700">
              <CurrentIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">{comparison.currentMode.name}</div>
              <div className="text-[11px] text-slate-500">
                {comparison.currentMonthlyCo2Kg} kg CO₂/month • Exposure:{' '}
                {comparison.currentExposureMultiplier}x
              </div>
            </div>
          </div>

          <ArrowRight className="w-5 h-5 text-emerald-600 hidden sm:block shrink-0" />

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
              <AltIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-950">
                {comparison.alternativeMode.name}
              </div>
              <div className="text-[11px] text-emerald-700">
                {comparison.alternativeMonthlyCo2Kg} kg CO₂/month • Exposure:{' '}
                {comparison.alternativeExposureMultiplier}x
              </div>
            </div>
          </div>
        </div>

        {/* Impact Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-emerald-600" />
              {t.commute.co2Saved}
            </div>
            <div className="text-2xl font-black text-emerald-950 mt-1">
              {comparison.monthlyCo2SavedKg}{' '}
              <span className="text-xs font-normal text-emerald-800">kg/month</span>
            </div>
            <div className="text-[11px] text-emerald-700 mt-1 font-medium">
              {comparison.pctCo2Reduction}% net emissions reduction
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200">
            <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              {t.commute.pollutionExposure}
            </div>
            <div className="text-2xl font-black text-blue-950 mt-1">
              {comparison.pctExposureReduction}%{' '}
              <span className="text-xs font-normal text-blue-800">Lower Inhalation</span>
            </div>
            <div className="text-[11px] text-blue-700 mt-1 font-medium">
              Inhalation multiplier drops to {comparison.alternativeExposureMultiplier}x
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200">
            <div className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-teal-600" />
              Annual Tree Sequestration Equiv.
            </div>
            <div className="text-2xl font-black text-teal-950 mt-1">
              {comparison.annualEquivalentTrees}{' '}
              <span className="text-xs font-normal text-teal-800">Mature Trees</span>
            </div>
            <div className="text-[11px] text-teal-700 mt-1 font-medium">
              Equivalent carbon offset per year
            </div>
          </div>
        </div>

        {/* Practical Guidance */}
        <div className="mt-6 space-y-2">
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Practical Commute Optimization Strategies
          </div>
          <div className="space-y-2">
            {comparison.practicalGuidance.map((guide, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed flex items-start gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                <span>{guide}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Assumptions Footnote */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed space-y-0.5">
          <div className="font-semibold text-slate-700">{t.commute.assumptionsNote}</div>
          {comparison.assumptions.map((assump, idx) => (
            <div key={idx}>• {assump}</div>
          ))}
        </div>
      </div>
    </div>
  );
};
