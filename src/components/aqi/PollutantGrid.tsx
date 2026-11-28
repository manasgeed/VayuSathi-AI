'use client';

import React from 'react';
import { AirQualityData, PollutantKey } from '@/lib/aqi/types';
import { CPCB_CATEGORIES, POLLUTANT_METADATA } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';
import { FlaskConical, MinusCircle } from 'lucide-react';

interface PollutantGridProps {
  data: AirQualityData;
  lang: Language;
  t: Translations;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ data, lang, t }) => {
  const pollutantKeys: PollutantKey[] = ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3', 'nh3', 'pb'];

  return (
    <section aria-label="Pollutant Breakdown" className="atmo-card p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[#E8F1F5]">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#14D4BD] shrink-0 mt-0.5">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#071B2B]">{t.aqi.subIndices}</h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Individual pollutant concentrations normalized to CPCB AQI breakpoints. These are
              indicative PM-only estimates — not official CPCB NAQI.
            </p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-[#0D2838] bg-[#F1F7F9] px-3 py-1.5 rounded-lg border border-[#DCE8EE] hidden sm:inline shrink-0">
          Overall Indicative Score = Max(PM Breakpoint Scores)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {pollutantKeys.map((key) => {
          const reading = data.pollutants[key];
          const meta = POLLUTANT_METADATA[key];

          if (!reading) {
            return (
              <div
                key={key}
                className="p-4 rounded-xl border border-dashed border-[#C8DBE4] bg-[#F7FAFC] flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-200/70 text-xs font-extrabold text-slate-600">
                      {meta.formula}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      <MinusCircle className="w-2.5 h-2.5 text-slate-400" />
                      Unmonitored
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-2 font-semibold">{meta.name}</div>
                </div>
                <div className="mt-4 pt-2.5 border-t border-slate-200/70 text-[11px] text-slate-500 leading-snug">
                  Raw µg/m³ or mg/m³ concentration not reported directly in current feed.
                </div>
              </div>
            );
          }

          const category = reading.category ? CPCB_CATEGORIES[reading.category] : null;
          const scorePct =
            reading.subIndex !== null
              ? Math.max(4, Math.min(100, Math.round((reading.subIndex / 500) * 100)))
              : 0;

          return (
            <div
              key={key}
              className="relative overflow-hidden p-4 rounded-xl border border-[#DCE8EE] bg-white hover:border-[#9EC0CF] hover:shadow-md transition-all duration-200 flex flex-col justify-between shadow-sm"
            >
              {/* Top Severity Indicator Strip */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: category?.color || '#64748B' }}
              />

              <div>
                {/* Header: Formula & Category Badge */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-base font-black tracking-tight text-[#071B2B]">
                    {reading.formula}
                  </span>
                  {category ? (
                    <span
                      className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md text-white shadow-sm"
                      style={{ backgroundColor: category.color }}
                    >
                      {lang === 'hi' ? category.labelHi : category.label}
                    </span>
                  ) : (
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-semibold">
                      No Index
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 font-medium mt-1 truncate">
                  {reading.name}
                </div>

                {/* Concentration & Unit */}
                <div className="mt-3 flex items-baseline justify-between border-t border-[#F1F7F9] pt-2.5">
                  <span className="text-[11px] font-medium text-slate-500">Concentration</span>
                  <span className="text-lg font-extrabold text-[#071B2B] tabular-nums">
                    {reading.concentration}{' '}
                    <span className="text-[11px] font-semibold text-slate-500">{reading.unit}</span>
                  </span>
                </div>

                {/* Indicative CPCB-breakpoint PM Score + Micro Severity Bar */}
                <div className="mt-1.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-500">
                      Indicative CPCB-breakpoint PM Score
                    </span>
                    <span
                      className="text-sm font-black tabular-nums shrink-0"
                      style={{ color: category?.color || '#334155' }}
                    >
                      {reading.subIndex ?? 'N/A'}
                    </span>
                  </div>
                  {reading.subIndex !== null && (
                    <div className="h-1.5 w-full rounded-full bg-[#EEF5F8] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${scorePct}%`,
                          backgroundColor: category?.color || '#64748B',
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Health statement footer */}
              <div
                className="mt-3 pt-2.5 border-t border-[#F1F7F9] text-[11px] text-slate-500 line-clamp-2 leading-relaxed"
                title={meta.description}
              >
                {meta.description}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
