// ============================================================
// src/components/aqi/CpcbScaleGuide.tsx
// Visual 6-band CPCB NAQI severity scale with expandable breakpoint matrix
// ============================================================

'use client';

import React, { memo, useState } from 'react';
import { CpcbCategory } from '@/lib/aqi/types';
import { CPCB_CATEGORIES } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';
import { ChevronDown, ChevronUp, BookOpen, AlertTriangle, Scale } from 'lucide-react';
import { CpcbBreakpointsMatrix } from './CpcbBreakpointsMatrix';

interface CpcbScaleGuideProps {
  currentAqi: number | null;
  currentCategory: CpcbCategory | null;
  lang: Language;
  t: Translations;
}

const CPCB_CATEGORY_ORDER: CpcbCategory[] = [
  'Good',
  'Satisfactory',
  'Moderate',
  'Poor',
  'Very Poor',
  'Severe',
];

function getMarkerPercentage(val: number): number {
  const aqi = Math.max(0, Math.min(500, val));
  const segWidth = 100 / 6;
  if (aqi <= 50) return (aqi / 50) * segWidth;
  if (aqi <= 100) return segWidth + ((aqi - 50) / 50) * segWidth;
  if (aqi <= 200) return 2 * segWidth + ((aqi - 100) / 100) * segWidth;
  if (aqi <= 300) return 3 * segWidth + ((aqi - 200) / 100) * segWidth;
  if (aqi <= 400) return 4 * segWidth + ((aqi - 300) / 100) * segWidth;
  return 5 * segWidth + ((aqi - 400) / 100) * segWidth;
}

/**
 * Displays CPCB National Air Quality Index 6-band scale and expandable methodology table.
 */
export const CpcbScaleGuide: React.FC<CpcbScaleGuideProps> = memo(function CpcbScaleGuide({
  currentAqi,
  currentCategory,
  lang,
  t,
}) {
  const [showTable, setShowTable] = useState(false);
  const percentage =
    currentAqi !== null && Number.isFinite(currentAqi) ? getMarkerPercentage(currentAqi) : null;

  return (
    <section aria-label="CPCB AQI Breakpoint Reference" className="atmo-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#071B2B]">{t.aqi.viewMethodology}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Official Indian Central Pollution Control Board (CPCB) National Air Quality Index scale.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="self-start shrink-0 flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:text-white bg-[#ECFDF5] hover:bg-[#059669] px-3.5 py-2 rounded-xl border border-[#10B981]/30 transition-all"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{showTable ? 'Hide Breakpoints' : 'Inspect CPCB Table'}</span>
          {showTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      <div className="mb-5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/90 text-[11px] text-amber-950 flex items-start gap-2.5 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          The displayed indicative PM estimate is <strong>non-regulatory</strong> — computed from
          PM2.5/PM10 alone. Official CPCB NAQI requires ≥3 qualifying pollutants (including PM2.5 or
          PM10) with prescribed averaging periods and ≥16 hours of continuous data.
        </p>
      </div>

      <div className="relative pt-7 pb-2">
        {percentage !== null ? (
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500 z-10"
            style={{ left: `${percentage}%` }}
          >
            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#071B2B] text-white shadow-sm tabular-nums whitespace-nowrap">
              AQI {currentAqi}
            </span>
            <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[5px] border-t-[#071B2B]" />
          </div>
        ) : (
          <div className="mb-2.5 text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block">
            Scale marker unavailable — AQI reading missing or insufficient
          </div>
        )}

        <div className="h-3.5 rounded-full overflow-hidden flex gap-0.5 bg-slate-100 p-0.5 shadow-inner">
          {CPCB_CATEGORY_ORDER.map((cat) => {
            const meta = CPCB_CATEGORIES[cat];
            const isCurrent = cat === currentCategory;
            return (
              <div
                key={cat}
                className={`h-full flex-1 first:rounded-l-full last:rounded-r-full transition-opacity ${
                  currentCategory && !isCurrent ? 'opacity-80' : 'opacity-100'
                }`}
                style={{ backgroundColor: meta.color }}
                title={`${cat}: ${meta.range[0]} - ${meta.range[1]}`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-6 gap-1 mt-2.5 text-[10px] font-medium text-slate-600 text-center">
          {CPCB_CATEGORY_ORDER.map((cat) => {
            const meta = CPCB_CATEGORIES[cat];
            const isCurrent = cat === currentCategory;
            return (
              <div
                key={cat}
                className={`px-1 py-1 rounded-lg transition-colors ${
                  isCurrent ? 'bg-[#071B2B] text-white font-bold shadow-sm' : ''
                }`}
              >
                <div className="truncate">{lang === 'hi' ? meta.labelHi : meta.label}</div>
                <div className={`text-[9px] tabular-nums ${isCurrent ? 'text-[#14D4BD]' : 'text-slate-400'}`}>
                  {meta.range[0]}–{meta.range[1]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showTable && <CpcbBreakpointsMatrix categories={CPCB_CATEGORY_ORDER} />}
    </section>
  );
});
