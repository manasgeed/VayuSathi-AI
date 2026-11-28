'use client';

import React, { useState } from 'react';
import { CpcbCategory, PollutantKey } from '@/lib/aqi/types';
import { CPCB_CATEGORIES, POLLUTANT_BREAKPOINTS } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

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
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t.aqi.viewMethodology}</h2>
          <p className="text-xs text-slate-500">
            Official Indian Central Pollution Control Board (CPCB) National Air Quality Index scale.
          </p>
          <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1 mt-1.5">
            ⚠️ The displayed indicative PM estimate is <strong>non-regulatory</strong> — computed from PM2.5/PM10 alone.
            Official CPCB NAQI requires ≥3 qualifying pollutants (including PM2.5 or PM10) with prescribed averaging periods and ≥16 hours of continuous data.
          </p>
        </div>
        <button
          onClick={() => setShowTable(!showTable)}
          className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{showTable ? 'Hide Breakpoints' : 'Inspect CPCB Table'}</span>
          {showTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Visual Multi-Segment Bar */}
      <div className="relative pt-6 pb-2">
        {/* Indicator Pin (hidden when AQI telemetry is unavailable rather than placing marker at 0 / Good) */}
        {percentage !== null ? (
          <div
            className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-500 z-10"
            style={{ left: `${percentage}%` }}
          >
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-900 text-white shadow-xs">
              AQI {currentAqi}
            </span>
            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-slate-900" />
          </div>
        ) : (
          <div className="mb-2 text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1 inline-block">
            Scale marker unavailable — AQI reading missing or insufficient
          </div>
        )}

        {/* The 6 Bar Segments */}
        <div className="h-3 rounded-full overflow-hidden flex shadow-inner">
          {categories.map((cat) => {
            const meta = CPCB_CATEGORIES[cat];
            return (
              <div
                key={cat}
                className="h-full flex-1"
                style={{ backgroundColor: meta.color }}
                title={`${cat}: ${meta.range[0]} - ${meta.range[1]}`}
              />
            );
          })}
        </div>

        {/* Labels below bar */}
        <div className="grid grid-cols-6 gap-1 mt-2 text-[10px] font-medium text-slate-600 text-center">
          {categories.map((cat) => {
            const meta = CPCB_CATEGORIES[cat];
            const isCurrent = cat === currentCategory;
            return (
              <div key={cat} className={`truncate ${isCurrent ? 'font-bold text-slate-900' : ''}`}>
                <div>{lang === 'hi' ? meta.labelHi : meta.label}</div>
                <div className="text-[9px] text-slate-400">
                  {meta.range[0]}–{meta.range[1]}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Official Breakpoints Table */}
      {showTable && (
        <div className="mt-6 pt-4 border-t border-slate-100 overflow-x-auto">
          <div className="text-xs font-bold text-slate-800 mb-2">
            Official Indian National Air Quality Index (NAQI) Breakpoint Matrix (Oct 2014)
          </div>
          <table className="w-full text-xs text-left border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="p-2 border border-slate-200">AQI Category (Index Range)</th>
                <th className="p-2 border border-slate-200">PM2.5 (24h, µg/m³)</th>
                <th className="p-2 border border-slate-200">PM10 (24h, µg/m³)</th>
                <th className="p-2 border border-slate-200">NO2 (24h, µg/m³)</th>
                <th className="p-2 border border-slate-200">SO2 (24h, µg/m³)</th>
                <th className="p-2 border border-slate-200">CO (8h, mg/m³)</th>
                <th className="p-2 border border-slate-200">O3 (8h, µg/m³)</th>
                <th className="p-2 border border-slate-200">NH3 (24h, µg/m³)</th>
                <th className="p-2 border border-slate-200">Pb (24h, µg/m³)</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                const meta = CPCB_CATEGORIES[cat];
                const getBp = (key: PollutantKey) => {
                  const bp = POLLUTANT_BREAKPOINTS[key]?.find((b) => b.category === cat);
                  return bp ? `${bp.bLow} – ${bp.bHigh}` : '—';
                };
                return (
                  <tr key={cat} className="hover:bg-slate-50">
                    <td className="p-2 border border-slate-200 font-bold" style={{ color: meta.color }}>
                      {cat} ({meta.range[0]}–{meta.range[1]})
                    </td>
                    <td className="p-2 border border-slate-200">{getBp('pm25')}</td>
                    <td className="p-2 border border-slate-200">{getBp('pm10')}</td>
                    <td className="p-2 border border-slate-200">{getBp('no2')}</td>
                    <td className="p-2 border border-slate-200">{getBp('so2')}</td>
                    <td className="p-2 border border-slate-200">{getBp('co')}</td>
                    <td className="p-2 border border-slate-200">{getBp('o3')}</td>
                    <td className="p-2 border border-slate-200">{getBp('nh3')}</td>
                    <td className="p-2 border border-slate-200">{getBp('pb')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-slate-500">
            *CPCB Regulation: Calculation requires minimum 3 monitored pollutants with at least one particulate matter (PM2.5 or PM10). Overall AQI is the maximum of all computed sub-indices.
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            *Lead (Pb) Averaging Distinction: The Indian National AQI breakpoint table specifies Pb using a 24-hour averaging period (µg/m³), separate from India&apos;s CPCB National Ambient Air Quality Standard (NAAQS) annual limit of 0.50 µg/m³ (and 24-hour ambient standard of 1.0 µg/m³). Pb AQI sub-indices are only computed from valid 24-hour averaged concentrations, never instantaneous readings.
          </p>
        </div>
      )}
    </div>
  );
};
