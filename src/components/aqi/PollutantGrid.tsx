'use client';

import React from 'react';
import { AirQualityData, PollutantKey } from '@/lib/aqi/types';
import { CPCB_CATEGORIES, POLLUTANT_METADATA } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';

interface PollutantGridProps {
  data: AirQualityData;
  lang: Language;
  t: Translations;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ data, lang, t }) => {
  const pollutantKeys: PollutantKey[] = ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3', 'nh3', 'pb'];

  return (
    <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t.aqi.subIndices}</h2>
          <p className="text-xs text-slate-500">
            Individual pollutant concentrations normalized to CPCB AQI breakpoints. These are indicative PM-only estimates — not official CPCB NAQI.
          </p>
        </div>
        <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100 hidden sm:inline">
          Overall Indicative Score = Max(PM Breakpoint Scores)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {pollutantKeys.map((key) => {
          const reading = data.pollutants[key];
          const meta = POLLUTANT_METADATA[key];

          if (!reading) {
            return (
              <div
                key={key}
                className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-400">{meta.formula}</span>
                    <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                      Unmonitored
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-medium">{meta.name}</div>
                </div>
                <div className="mt-4 text-[11px] text-slate-400 leading-tight">
                  Raw µg/m³ or mg/m³ concentration not reported directly in current feed.
                </div>
              </div>
            );
          }

          const category = reading.category ? CPCB_CATEGORIES[reading.category] : null;

          return (
            <div
              key={key}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-shadow shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Header: Formula & Category Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-base font-black text-slate-900">{reading.formula}</span>
                  {category ? (
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-md text-white shadow-xs"
                      style={{ backgroundColor: category.color }}
                    >
                      {lang === 'hi' ? category.labelHi : category.label}
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                      No Index
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 font-medium mt-1 truncate">
                  {reading.name}
                </div>

                {/* Concentration & Unit */}
                <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-2">
                  <span className="text-xs text-slate-500">Concentration</span>
                  <span className="text-base font-bold text-slate-900">
                    {reading.concentration}{' '}
                    <span className="text-xs font-normal text-slate-500">{reading.unit}</span>
                  </span>
                </div>

                {/* Sub-Index */}
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xs text-slate-500">Indicative PM Score</span>
                  <span
                    className="text-sm font-extrabold"
                    style={{ color: category?.color || '#334155' }}
                  >
                    {reading.subIndex ?? 'N/A'}
                  </span>
                </div>
              </div>

              {/* Health statement footer */}
              <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-500 line-clamp-2" title={meta.description}>
                {meta.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
