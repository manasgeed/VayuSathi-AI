// ============================================================
// src/components/aqi/HeroTelemetryColumn.tsx
// Right-hand hero panel rendering health statement, spatial scope, weather & provenance
// ============================================================

'use client';

import React, { memo } from 'react';
import { AirQualityData, CpcbCategory } from '@/lib/aqi/types';
import { CPCB_CATEGORIES } from '@/lib/aqi/constants';
import { Language, Translations } from '@/lib/i18n';
import { AlertTriangle, Clock, Compass, Database, Droplets, ExternalLink, HeartPulse, Thermometer, Wind } from 'lucide-react';
import { formatHeroTimestampIST } from './heroHelpers';

interface HeroTelemetryColumnProps {
  data: AirQualityData;
  categoryMeta: (typeof CPCB_CATEGORIES)[CpcbCategory] | null;
  lang: Language;
  t: Translations;
}

function HealthImpactBox({
  data,
  categoryMeta,
  lang,
}: Pick<HeroTelemetryColumnProps, 'data' | 'categoryMeta' | 'lang'>) {
  if (!categoryMeta) {
    return (
      <div className="p-4 rounded-xl border border-amber-300/60 bg-amber-50 text-amber-950">
        <div className="text-xs font-bold text-amber-950 mb-1 flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-amber-700" aria-hidden="true" />
          Precautionary Health Notice (Telemetry Unavailable)
        </div>
        <p className="text-xs leading-relaxed text-amber-900">
          Verified pollutant metrics could not be loaded for this location ({data.freshnessStatus}). Do NOT assume
          outdoor air is clean. Watch for visible haze, wear a fitted N95/FFP2 mask near heavy traffic, and confirm
          readings on the official CPCB Sameer app.
        </p>
      </div>
    );
  }
  return (
    <div className="p-4 rounded-xl bg-white text-[#071B2B] shadow-sm border border-white/20">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#071B2B] flex items-center gap-1.5">
          <HeartPulse className="w-4 h-4" style={{ color: categoryMeta.color }} aria-hidden="true" />
          Health Impact Summary
        </span>
        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: categoryMeta.color }} />
      </div>
      <p className="text-xs leading-relaxed text-slate-700 font-medium">
        {lang === 'hi' ? categoryMeta.healthStatementHi : categoryMeta.healthStatement}
      </p>
    </div>
  );
}

function WeatherAndProvenanceFooter({ data, t }: Pick<HeroTelemetryColumnProps, 'data' | 't'>) {
  return (
    <>
      {data.weather && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200 bg-white/[0.05] px-3.5 py-2.5 rounded-xl border border-white/10">
          {data.weather.temperatureC !== undefined && (
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-[#14D4BD]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{data.weather.temperatureC}°C</span>
            </div>
          )}
          {data.weather.relativeHumidityPct !== undefined && (
            <div className="flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{data.weather.relativeHumidityPct}% Humidity</span>
            </div>
          )}
          {data.weather.windSpeedKmph !== undefined && (
            <div className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{data.weather.windSpeedKmph} km/h Wind</span>
            </div>
          )}
          {data.weather.weatherCodeDescription && <span className="text-slate-300">• {data.weather.weatherCodeDescription}</span>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 pt-3 border-t border-white/10">
        <div className="flex items-start gap-2">
          <Clock className="w-3.5 h-3.5 text-[#14D4BD] mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <div>{t.aqi.observedAt}: <strong className="text-white tabular-nums">{formatHeroTimestampIST(data.observationTime)}</strong></div>
            <div className="text-[11px] text-slate-400 tabular-nums">{t.aqi.retrievedAt}: {formatHeroTimestampIST(data.retrievalTime)}</div>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Database className="w-3.5 h-3.5 text-[#38BDF8] mt-0.5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div>Attribution: <strong className="text-white">{data.attributionText || data.provider}</strong></div>
            {data.providerWebsite && (
              <a href={data.providerWebsite} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#38BDF8] hover:text-[#14D4BD] hover:underline inline-flex items-center gap-1 mt-0.5">
                Documentation <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Right-hand AQI hero panel showing health summary, spatial resolution, weather, and provenance.
 */
export const HeroTelemetryColumn: React.FC<HeroTelemetryColumnProps> = memo(
  function HeroTelemetryColumn({ data, categoryMeta, lang, t }) {
    return (
      <div className="lg:col-span-7 space-y-3.5">
        <HealthImpactBox data={data} categoryMeta={categoryMeta} lang={lang} />
        <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10 text-[11px] text-slate-200 space-y-1">
          <div className="flex items-start gap-2">
            <Compass className="w-3.5 h-3.5 text-[#38BDF8] mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong className="text-white">Spatial Specification:</strong> {data.spatialResolution || '~45 km Grid'} •{' '}
              {data.dataType === 'ground-station-observation' ? 'In-situ Point Sensor' : 'Numerical Composition Forecast'}
            </span>
          </div>
          {data.modelUpdateCycle && <div className="text-[11px] text-slate-300 ml-5">Update Cycle: {data.modelUpdateCycle}</div>}
          {data.spatialLimitation && <div className="text-[11px] text-slate-300/90 ml-5 leading-relaxed">{data.spatialLimitation}</div>}
        </div>
        {data.providerReportedAqi && (
          <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-[11px] text-sky-100">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white">{data.providerReportedAqi.scaleName}:</span>
              <span className="font-black text-sm text-[#38BDF8] tabular-nums">{data.providerReportedAqi.value}</span>
            </div>
            <p className="text-[10px] text-sky-200/90 mt-1">{data.providerReportedAqi.note}</p>
          </div>
        )}
        <WeatherAndProvenanceFooter data={data} t={t} />
      </div>
    );
  }
);
