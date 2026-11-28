'use client';

import React, { memo } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { Language } from '@/lib/i18n';
import { Sparkline } from '@/components/shared/Sparkline';
import { TrendingUp, Clock, Layers, ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface HourlyTrendCardProps {
  data: AirQualityData;
  lang: Language;
}

export const HourlyTrendCard: React.FC<HourlyTrendCardProps> = memo(function HourlyTrendCard({
  data,
  lang,
}) {
  const forecast = data.hourlyForecast;
  if (!forecast || forecast.points.length < 3) {
    return null;
  }

  const pm25Series = forecast.points.map((p) => p.pm25);
  const pm10Series = forecast.points.map((p) => p.pm10);
  const timeLabels = forecast.points.map((p) => `${p.hourLabel} IST`);

  const minPm25 = Math.min(...pm25Series);
  const maxPm25 = Math.max(...pm25Series);
  const minPm10 = Math.min(...pm10Series);
  const maxPm10 = Math.max(...pm10Series);

  const bestPoint = forecast.points.reduce((best, cur) =>
    cur.pm25 < best.pm25 ? cur : best
  );
  const peakPoint = forecast.points.reduce((worst, cur) =>
    cur.pm25 > worst.pm25 ? cur : worst
  );

  return (
    <section
      aria-label="24-Hour Atmospheric Dispersion Trajectory"
      className="atmo-card p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E8F1F5]">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#071B2B] text-[#38BDF8] shrink-0 mt-0.5">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#071B2B]">
              {lang === 'hi'
                ? '24-घंटे क्षेत्रीय PM₂.₅ और PM₁₀ पूर्वानुमान रुझान'
                : '24-Hour Regional PM₂.₅ & PM₁₀ Dispersion Trajectory'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
              <span>
                {forecast.source} • {forecast.spatialResolution} (Separate from point ground sensor KPI)
              </span>
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs bg-[#ECFDF5] border border-[#10B981]/30 px-3 py-1.5 rounded-xl text-[#065F46] self-start sm:self-auto shrink-0">
          <Clock className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
          <span>
            Lowest PM₂.₅ Window:{' '}
            <strong className="tabular-nums">{bestPoint.hourLabel} IST</strong> ({bestPoint.pm25} µg/m³)
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PM2.5 Trajectory */}
        <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-b from-[#F6FAFC] to-white border border-[#DCE8EE]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
              <span className="text-xs font-extrabold text-[#071B2B]">
                Fine Particulate (PM₂.₅ Forecast)
              </span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F1F7F9] text-[#0D2838] tabular-nums">
              {minPm25} – {maxPm25} µg/m³
            </span>
          </div>

          <Sparkline
            values={pm25Series}
            color="#10B981"
            label="24-hour regional PM2.5 forecast"
            unit="µg/m³"
            timeLabels={timeLabels}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-[#E8F1F5] tabular-nums">
            <span>Start: {forecast.points[0]?.hourLabel} IST</span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
              <ArrowUpRight className="w-3 h-3" />
              Peak: {peakPoint.hourLabel} IST ({peakPoint.pm25} µg/m³)
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
              <ArrowDownRight className="w-3 h-3" />
              End: {forecast.points[forecast.points.length - 1]?.hourLabel} IST
            </span>
          </div>
        </div>

        {/* PM10 Trajectory */}
        <div className="p-4 sm:p-5 rounded-xl bg-gradient-to-b from-[#F6FAFC] to-white border border-[#DCE8EE]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
              <span className="text-xs font-extrabold text-[#071B2B]">
                Coarse Particulate (PM₁₀ Forecast)
              </span>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F1F7F9] text-[#0D2838] tabular-nums">
              {minPm10} – {maxPm10} µg/m³
            </span>
          </div>

          <Sparkline
            values={pm10Series}
            color="#F59E0B"
            label="24-hour regional PM10 forecast"
            unit="µg/m³"
            timeLabels={timeLabels}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-[#E8F1F5] tabular-nums">
            <span>Start: {forecast.points[0]?.hourLabel} IST</span>
            <span className="inline-flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
              <ArrowUpRight className="w-3 h-3" />
              Peak: {peakPoint.hourLabel} IST ({peakPoint.pm10} µg/m³)
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
              End: {forecast.points[forecast.points.length - 1]?.hourLabel} IST
            </span>
          </div>
        </div>
      </div>
    </section>
  );
});
