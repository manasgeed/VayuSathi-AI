'use client';

import React, { memo } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { Language } from '@/lib/i18n';
import { Sparkline } from '@/components/shared/Sparkline';
import { TrendingUp, Clock, Layers } from 'lucide-react';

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
      className="mt-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            {lang === 'hi'
              ? '24-घंटे क्षेत्रीय PM₂.₅ और PM₁₀ पूर्वानुमान रुझान'
              : '24-Hour Regional PM₂.₅ & PM₁₀ Dispersion Trajectory'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
            <Layers className="w-3 h-3 text-slate-400 shrink-0" />
            <span>
              {forecast.source} • {forecast.spatialResolution} (Separate from point ground sensor KPI)
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg text-slate-600 self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>
            Lowest PM₂.₅ Window: <strong>{bestPoint.hourLabel} IST</strong> ({bestPoint.pm25} µg/m³)
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* PM2.5 Sparkline */}
        <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-800">Fine Particulate (PM₂.₅ Forecast)</span>
            <span className="text-[11px] font-semibold text-slate-600">
              {minPm25} – {maxPm25} µg/m³
            </span>
          </div>
          <Sparkline
            values={pm25Series}
            color="#059669"
            label="24-hour regional PM2.5 forecast"
            unit="µg/m³"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>{forecast.points[0]?.hourLabel} IST</span>
            <span>Peak expected: {peakPoint.hourLabel} IST ({peakPoint.pm25} µg/m³)</span>
            <span>{forecast.points[forecast.points.length - 1]?.hourLabel} IST</span>
          </div>
        </div>

        {/* PM10 Sparkline */}
        <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-800">Coarse Particulate (PM₁₀ Forecast)</span>
            <span className="text-[11px] font-semibold text-slate-600">
              {minPm10} – {maxPm10} µg/m³
            </span>
          </div>
          <Sparkline
            values={pm10Series}
            color="#d97706"
            label="24-hour regional PM10 forecast"
            unit="µg/m³"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1">
            <span>{forecast.points[0]?.hourLabel} IST</span>
            <span>Peak expected: {peakPoint.hourLabel} IST ({peakPoint.pm10} µg/m³)</span>
            <span>{forecast.points[forecast.points.length - 1]?.hourLabel} IST</span>
          </div>
        </div>
      </div>
    </section>
  );
});
