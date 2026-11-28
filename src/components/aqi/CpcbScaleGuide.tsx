'use client';

import React, { useState } from 'react';
import { CpcbCategory, PollutantKey } from '@/lib/aqi/types';
import { CPCB_CATEGORIES, POLLUTANT_BREAKPOINTS } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';
import { ChevronDown, ChevronUp, BookOpen, AlertTriangle, Scale } from 'lucide-react';

interface CpcbScaleGuideProps {
  currentAqi: number | null;
  currentCategory: CpcbCategory | null;
  lang: Language;
  t: Translations;
}

export const CpcbScaleGuide: React.FC<CpcbScaleGuideProps> = ({
  currentAqi,
  currentCategory,
  lang,
  t,
}) => {
  const [showTable, setShowTable] = useState(false);

  const categories: CpcbCategory[] = [
    'Good',
    'Satisfactory',
    'Moderate',
    'Poor',
    'Very Poor',
    'Severe',
  ];

  // Piecewise marker position aligned to the 6 equal-width CPCB category bar segments
  // Segments: [0-50], [51-100], [101-200], [201-300], [301-400], [401-500]
  const getMarkerPercentage = (val: number) => {
    const aqi = Math.max(0, Math.min(500, val));
    const segWidth = 100 / 6;
    if (aqi <= 50) return (aqi / 50) * segWidth;
    if (aqi <= 100) return segWidth + ((aqi - 50) / 50) * segWidth;
    if (aqi <= 200) return 2 * segWidth + ((aqi - 100) / 100) * segWidth;
    if (aqi <= 300) return 3 * segWidth + ((aqi - 200) / 100) * segWidth;
    if (aqi <= 400) return 4 * segWidth + ((aqi - 300) / 100) * segWidth;
    return 5 * segWidth + ((aqi - 400) / 100) * segWidth;
  };
  const hasValidAqi = currentAqi !== null && Number.isFinite(currentAqi);
  const percentage = hasValidAqi ? getMarkerPercentage(currentAqi as number) : null;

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
          onClick={() => setShowTable(!showTable)}
          className="self-start shrink-0 flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:text-white bg-[#ECFDF5] hover:bg-[#059669] px-3.5 py-2 rounded-xl border border-[#10B981]/30 transition-all"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{showTable ? 'Hide Breakpoints' : 'Inspect CPCB Table'}</span>
          {showTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Non-regulatory disclaimer */}
      <div className="mb-5 p-3 rounded-xl bg-amber-50/80 border border-amber-200/90 text-[11px] text-amber-950 flex items-start gap-2.5 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          The displayed indicative PM estimate is <strong>non-regulatory</strong> — computed from
          PM2.5/PM10 alone. Official CPCB NAQI requires ≥3 qualifying pollutants (including PM2.5 or
          PM10) with prescribed averaging periods and ≥16 hours of continuous data.
        </p>
      </div>

      {/* Visual Multi-Segment Severity Progression Bar */}
      <div className="relative pt-7 pb-2">
        {/* Indicator Pin (hidden when AQI telemetry is unavailable rather than placing marker at 0 / Good) */}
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

        {/* The 6 Bar Segments */}
        <div className="h-3.5 rounded-full overflow-hidden flex gap-0.5 bg-slate-100 p-0.5 shadow-inner">
          {categories.map((cat) => {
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

        {/* Labels below bar */}
        <div className="grid grid-cols-6 gap-1 mt-2.5 text-[10px] font-medium text-slate-600 text-center">
          {categories.map((cat) => {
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
                <div
                  className={`text-[9px] tabular-nums ${
                    isCurrent ? 'text-[#14D4BD]' : 'text-slate-400'
                  }`}
                >
                  {meta.range[0]}–{meta.range[1]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Official Breakpoints Table */}
      {showTable && (
        <div className="mt-6 pt-5 border-t border-[#E8F1F5] overflow-x-auto">
          <div className="text-xs font-extrabold text-[#071B2B] mb-2.5">
            Official Indian National Air Quality Index (NAQI) Breakpoint Matrix (Oct 2014)
          </div>
          <table className="w-full text-xs text-left border-collapse rounded-xl overflow-hidden border border-[#DCE8EE]">
            <thead>
              <tr className="bg-[#071B2B] text-slate-100">
                <th className="p-2.5 border border-[#133549] font-bold">AQI Category (Range)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">PM2.5 (24h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">PM10 (24h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">NO2 (24h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">SO2 (24h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">CO (8h, mg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">O3 (8h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">NH3 (24h, µg/m³)</th>
                <th className="p-2.5 border border-[#133549] font-semibold">Pb (24h, µg/m³)</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, idx) => {
                const meta = CPCB_CATEGORIES[cat];
                const getBp = (key: PollutantKey) => {
                  const bp = POLLUTANT_BREAKPOINTS[key]?.find((b) => b.category === cat);
                  return bp ? `${bp.bLow} – ${bp.bHigh}` : '—';
                };
                return (
                  <tr
                    key={cat}
                    className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#F6FAFC]'} hover:bg-[#ECFDF5]/60 transition-colors tabular-nums`}
                  >
                    <td className="p-2.5 border border-[#E2ECF1] font-bold" style={{ color: meta.color }}>
                      {cat} ({meta.range[0]}–{meta.range[1]})
                    </td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('pm25')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('pm10')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('no2')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('so2')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('co')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('o3')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('nh3')}</td>
                    <td className="p-2.5 border border-[#E2ECF1]">{getBp('pb')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-slate-600 leading-relaxed">
            *CPCB Regulation: Calculation requires minimum 3 monitored pollutants with at least one
            particulate matter (PM2.5 or PM10). Overall AQI is the maximum of all computed sub-indices.
          </p>
          <p className="mt-1 text-[11px] text-slate-600 leading-relaxed">
            *Lead (Pb) Averaging Distinction: The Indian National AQI breakpoint table specifies Pb
            using a 24-hour averaging period (µg/m³), separate from India&apos;s CPCB National
            Ambient Air Quality Standard (NAAQS) annual limit of 0.50 µg/m³ (and 24-hour ambient
            standard of 1.0 µg/m³). Pb AQI sub-indices are only computed from valid 24-hour averaged
            concentrations, never instantaneous readings.
          </p>
        </div>
      )}
    </section>
  );
};
