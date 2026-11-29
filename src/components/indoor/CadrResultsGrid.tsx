// ============================================================
// src/components/indoor/CadrResultsGrid.tsx
// Computed room area, volume, required CADR, ACH adequacy & 80% drawdown grid
// ============================================================

'use client';

import React, { memo } from 'react';
import { CadrCalculationResult } from '@/lib/calculators/cadr';
import { Translations } from '@/lib/i18n';
import { AlertOctagon, Box, CheckCircle2, Clock } from 'lucide-react';

interface CadrResultsGridProps {
  cadrResult: CadrCalculationResult;
  targetAch: number;
  achFillPct: number;
  t: Translations;
}

/**
 * Renders calculated CADR outputs, volume, 80% clean-down duration, and purifier adequacy bar.
 */
export const CadrResultsGrid: React.FC<CadrResultsGridProps> = memo(function CadrResultsGrid({
  cadrResult,
  targetAch,
  achFillPct,
  t,
}) {
  return (
    <>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2 lg:col-span-1 p-5 rounded-xl bg-gradient-to-br from-[#071B2B] to-[#0D2838] text-white border border-cyan-500/20 shadow-sm">
          <div className="text-[11px] text-[#14D4BD] font-bold uppercase tracking-wider">
            {t.indoor.requiredCadr}
          </div>
          <div className="text-3xl font-black text-white mt-1.5 tabular-nums">
            {cadrResult.requiredCadrCmh} <span className="text-xs font-semibold text-slate-300">m³/h</span>
          </div>
          <div className="text-[11px] text-[#38BDF8] font-medium mt-1 tabular-nums">
            Equivalent to ~{cadrResult.requiredCadrCfm} CFM
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F6FAFC] border border-[#DCE8EE]">
          <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
            <Box className="w-3.5 h-3.5 text-slate-400" />
            Room Volume
          </div>
          <div className="text-2xl font-extrabold text-[#071B2B] mt-1.5 tabular-nums">
            {cadrResult.volumeCuM} <span className="text-xs font-semibold text-slate-500">m³</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {cadrResult.floorAreaSqFt} sq ft • {cadrResult.volumeCuFt} cu ft
          </div>
        </div>

        <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/80">
          <div className="text-xs text-[#0D2838] font-bold">{t.indoor.estimatedCleaningTime}</div>
          <div className="text-2xl font-extrabold text-[#071B2B] mt-1.5 flex items-baseline gap-1.5 tabular-nums">
            <Clock className="w-4 h-4 text-[#0284C7] shrink-0" />
            <span>{cadrResult.estCleanDownMinutes} mins</span>
          </div>
          <div className="text-[11px] text-sky-800 mt-1 font-medium">For 80% indoor PM2.5 drawdown</div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#DCE8EE] flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Purifier Capacity Status</div>
            <div className="text-sm font-extrabold text-[#071B2B] mt-1.5">
              {cadrResult.isPurifierAdequate === undefined ? (
                <span className="text-slate-500">Specify CADR above</span>
              ) : cadrResult.isPurifierAdequate ? (
                <span className="text-[#047857] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" /> Fully Adequate
                </span>
              ) : (
                <span className="text-amber-700 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4" /> Underpowered
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 space-y-1">
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  cadrResult.isPurifierAdequate ? 'bg-[#10B981]' : 'bg-amber-500'
                }`}
                style={{ width: `${achFillPct}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 tabular-nums">
              {cadrResult.achievedAch !== undefined
                ? `Delivers ${cadrResult.achievedAch} ACH (target ${targetAch})`
                : 'Enter model CADR'}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-[#F6FAFC] rounded-xl border border-[#DCE8EE] text-xs text-slate-700 leading-relaxed">
        <p className="font-bold text-[#071B2B] mb-1.5">{cadrResult.suitabilityAssessment}</p>
        <div className="text-[11px] text-slate-500 space-y-0.5">
          {cadrResult.assumptions.map((a, i) => (
            <div key={i}>• {a}</div>
          ))}
        </div>
      </div>
    </>
  );
});
