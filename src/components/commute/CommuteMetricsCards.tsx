// ============================================================
// src/components/commute/CommuteMetricsCards.tsx
// Renders commute mode comparison bridge and 3 exposure/carbon KPI cards
// ============================================================

'use client';

import React, { memo } from 'react';
import { CommuteComparisonResult } from '@/lib/calculators/commute';
import { CommuteMode } from '@/lib/store/household';
import { Translations } from '@/lib/i18n';
import { ArrowRight, Leaf, ShieldCheck, TrendingDown } from 'lucide-react';
import { CommuteModeIcon } from './CommuteModeIcon';

interface CommuteMetricsCardsProps {
  currentMode: CommuteMode;
  altMode: CommuteMode;
  comparison: CommuteComparisonResult;
  t: Translations;
}

function ModeComparisonBridge({ currentMode, altMode, comparison }: Omit<CommuteMetricsCardsProps, 't'>) {
  const isExposureHigher = comparison.alternativeExposureMultiplier > comparison.currentExposureMultiplier;
  const altHeader =
    comparison.monthlyCo2SavedKg > 0 && !isExposureHigher
      ? 'Cleaner Alternative'
      : comparison.monthlyCo2SavedKg > 0
      ? 'Lower-Carbon Alternative'
      : 'Comparison Alternative';

  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="p-4 rounded-xl bg-[#071B2B] text-white border border-slate-700 flex items-center gap-3.5">
        <div className="p-3 rounded-xl bg-white/10 text-slate-200 shrink-0"><CommuteModeIcon mode={currentMode} /></div>
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Current Commute</div>
          <div className="text-xs font-bold text-white truncate">{comparison.currentMode.name}</div>
          <div className="text-[11px] text-slate-300 mt-0.5 tabular-nums">
            {comparison.currentMonthlyCo2Kg} kg CO₂/mo • Exposure: <strong>{comparison.currentExposureMultiplier}x</strong>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <div className="p-2 rounded-full bg-[#ECFDF5] border border-[#10B981]/30 text-[#059669]">
          <ArrowRight className="w-4 h-4 rotate-90 md:rotate-0" aria-hidden="true" />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-br from-[#ECFDF5] to-[#F0FDFA] border border-[#10B981] flex items-center gap-3.5 shadow-sm">
        <div className="p-3 rounded-xl bg-gradient-to-br from-[#059669] to-[#14D4BD] text-white shrink-0"><CommuteModeIcon mode={altMode} /></div>
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-[#047857] font-bold">{altHeader}</div>
          <div className="text-xs font-extrabold text-[#071B2B] truncate">{comparison.alternativeMode.name}</div>
          <div className="text-[11px] text-[#065F46] mt-0.5 tabular-nums">
            {comparison.alternativeMonthlyCo2Kg} kg CO₂/mo • Exposure: <strong>{comparison.alternativeExposureMultiplier}x</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders the mode comparison bridge and 3 CO2/inhalation/tree KPI cards.
 */
export const CommuteMetricsCards: React.FC<CommuteMetricsCardsProps> = memo(
  function CommuteMetricsCards({ currentMode, altMode, comparison, t }) {
    const isExposureLower = comparison.alternativeExposureMultiplier < comparison.currentExposureMultiplier;
    const isExposureHigher = comparison.alternativeExposureMultiplier > comparison.currentExposureMultiplier;
    const pctAbs =
      comparison.currentExposureMultiplier > 0
        ? Math.round((Math.abs(comparison.currentExposureMultiplier - comparison.alternativeExposureMultiplier) / comparison.currentExposureMultiplier) * 100)
        : 0;

    return (
      <>
        <ModeComparisonBridge currentMode={currentMode} altMode={altMode} comparison={comparison} />
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 sm:p-5 rounded-xl bg-[#ECFDF5]/70 border border-[#10B981]/30">
            <div className="text-xs font-bold text-[#065F46] flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
              {t.commute.co2Saved}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {comparison.monthlyCo2SavedKg} <span className="text-xs font-semibold text-[#047857]">kg/month</span>
            </div>
            <div className="text-[11px] text-[#065F46] mt-1 font-semibold tabular-nums">{comparison.pctCo2Reduction}% net emissions reduction</div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-sky-50/80 border border-sky-200">
            <div className="text-xs font-bold text-[#0D2838] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              {t.commute.pollutionExposure}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {isExposureLower ? (
                <>{comparison.pctExposureReduction}% <span className="text-xs font-semibold text-[#0284C7]">Lower Inhalation</span></>
              ) : isExposureHigher ? (
                <>+{pctAbs}% <span className="text-xs font-semibold text-amber-700">Higher Inhalation</span></>
              ) : (
                <>0% <span className="text-xs font-semibold text-slate-600">Equal Exposure</span></>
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
              <Leaf className="w-4 h-4 text-teal-600" aria-hidden="true" />
              Annual Tree Sequestration Equiv.
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#071B2B] mt-1.5 tabular-nums">
              {comparison.annualEquivalentTrees} <span className="text-xs font-semibold text-teal-700">Mature Trees</span>
            </div>
            <div className="text-[11px] text-teal-800 mt-1 font-semibold">Equivalent carbon offset per year</div>
          </div>
        </div>
      </>
    );
  }
);
