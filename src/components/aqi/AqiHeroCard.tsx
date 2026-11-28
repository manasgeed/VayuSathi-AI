'use client';

import React from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { CPCB_CATEGORIES } from '@/lib/aqi/constants';
import { Translations, Language } from '@/lib/i18n';
import {
  Clock,
  Database,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Thermometer,
  Droplets,
  Wind,
  Layers,
  MapPin,
  HeartPulse,
  Compass,
} from 'lucide-react';

interface AqiHeroCardProps {
  data: AirQualityData;
  isLoading: boolean;
  onRefresh: () => void;
  lang: Language;
  t: Translations;
}

export const AqiHeroCard: React.FC<AqiHeroCardProps> = ({
  data,
  isLoading,
  onRefresh,
  lang,
  t,
}) => {
  const cpcb = data.calculatedAqi;
  const isOfficial = cpcb.isOfficialRegulatory;
  const isUnavailable =
    data.dataType === 'unavailable' ||
    data.freshnessStatus === 'insufficient-measurements' ||
    data.freshnessStatus === 'location-unavailable' ||
    data.freshnessStatus === 'provider-unavailable';
  const displayAqi = isUnavailable
    ? null
    : isOfficial
    ? cpcb.officialAqi
    : (cpcb.indicativeIndex ?? cpcb.provisionalAqi);
  const activeCategory = isUnavailable
    ? null
    : isOfficial
    ? cpcb.officialCategory
    : (cpcb.indicativeCategory ?? cpcb.provisionalCategory);
  const categoryMeta = activeCategory ? CPCB_CATEGORIES[activeCategory] : null;

  const formatIST = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return (
        date.toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }) +
        ', ' +
        date.toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: 'numeric',
          month: 'short',
        })
      );
    } catch {
      return isoString;
    }
  };

  const getFreshnessColor = (status: AirQualityData['freshnessStatus']) => {
    switch (status) {
      case 'fresh':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35';
      case 'delayed':
        return 'bg-amber-500/15 text-amber-200 border-amber-400/35';
      case 'stale':
      case 'insufficient-measurements':
      case 'location-unavailable':
      case 'provider-unavailable':
        return 'bg-rose-500/20 text-rose-200 border-rose-400/40';
    }
  };

  const getFreshnessLabel = (status: AirQualityData['freshnessStatus']) => {
    switch (status) {
      case 'fresh':
        return t.aqi.freshnessFresh;
      case 'delayed':
        return t.aqi.freshnessDelayed;
      case 'stale':
        return t.aqi.freshnessStale;
      case 'insufficient-measurements':
        return lang === 'hi' ? 'अपर्याप्त मापन डेटा' : 'Insufficient Measurements';
      case 'location-unavailable':
        return lang === 'hi' ? 'निर्देशांक अनुपलब्ध' : 'Location Unavailable';
      case 'provider-unavailable':
        return lang === 'hi' ? 'डेटा प्रदाता अनुपलब्ध' : 'Provider Unavailable';
    }
  };

  const getDataTypeBadge = () => {
    if (data.dataType === 'unavailable') {
      return {
        label: lang === 'hi' ? 'टेलीमेट्री अनुपलब्ध' : 'Telemetry Unavailable',
        badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
      };
    }
    if (data.dataType === 'ground-station-observation') {
      return {
        label: `In-Situ Ground Station (${data.provider})`,
        badgeClass: 'bg-teal-400/15 text-[#14D4BD] border-[#14D4BD]/35',
      };
    }
    return {
      label: 'Model Atmospheric Composition Forecast (Copernicus CAMS Global ~45 km)',
      badgeClass: 'bg-sky-400/15 text-sky-200 border-sky-400/35',
    };
  };

  const dtBadge = getDataTypeBadge();

  return (
    <section
      aria-label="Current Air Quality Overview"
      className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#071B2B] via-[#0A2234] to-[#0D2838] text-white p-5 sm:p-7 shadow-atmo-hero"
    >
      {/* Subtle Atmospheric Radial Glows & Wind Contour Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[#14D4BD]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-72 h-72 rounded-full bg-[#38BDF8]/10 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 800 220"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-36 opacity-[0.11]"
      >
        <path
          d="M0 165 C 160 120, 290 195, 450 140 C 600 88, 700 135, 800 95"
          stroke="#14D4BD"
          strokeWidth="1.5"
        />
        <path
          d="M0 190 C 190 145, 340 215, 510 160 C 640 118, 730 155, 800 125"
          stroke="#38BDF8"
          strokeWidth="1.2"
        />
      </svg>

      {/* Top Header: Location, Provenance, Freshness & Refresh */}
      <div className="relative flex flex-col sm:flex-row sm:items-start justify-between pb-5 border-b border-white/10 gap-3.5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              {data.locationName}
            </h1>

            {/* Data Type Origin Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${dtBadge.badgeClass}`}
            >
              <Layers className="w-3 h-3 shrink-0" />
              {dtBadge.label}
            </span>

            {/* Freshness Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getFreshnessColor(
                data.freshnessStatus
              )}`}
              title={data.freshnessNote}
            >
              {data.freshnessStatus === 'fresh' && <CheckCircle2 className="w-3 h-3" />}
              {data.freshnessStatus === 'delayed' && <AlertTriangle className="w-3 h-3" />}
              {data.freshnessStatus !== 'fresh' && data.freshnessStatus !== 'delayed' && (
                <AlertCircle className="w-3 h-3" />
              )}
              {getFreshnessLabel(data.freshnessStatus)}
            </span>
          </div>

          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#14D4BD] shrink-0" />
            <span className="truncate">
              Target Identifier:{' '}
              <strong className="text-white font-semibold">{data.stationName}</strong>
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="self-start shrink-0 flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 hover:border-[#14D4BD]/50 rounded-xl transition-all disabled:opacity-60"
          title="Fetch latest observation from external provider"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#14D4BD] ${isLoading ? 'animate-spin' : ''}`} />
          <span>{lang === 'hi' ? 'लाइव डेटा रिफ्रेश करें' : 'Refresh Live Feed'}</span>
        </button>
      </div>

      {/* Main AQI Readout & Atmospheric Telemetry */}
      <div className="relative mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Primary AQI Metric & Compliance */}
        <div className="lg:col-span-5 flex flex-col items-start">
          <div className="text-[11px] uppercase font-bold text-[#14D4BD] tracking-[0.1em] mb-2">
            {isOfficial
              ? lang === 'hi'
                ? 'आधिकारिक CPCB NAQI (नियामक)'
                : 'Official CPCB NAQI (Regulatory)'
              : data.dataType === 'ground-station-observation'
              ? lang === 'hi'
                ? 'सांकेतिक CPCB ब्रेकपॉइंट PM अनुमान (ग्राउंड स्टेशन)'
                : 'Indicative CPCB-breakpoint PM Estimate'
              : lang === 'hi'
              ? 'सांकेतिक CPCB अनुमान (मॉडल पूर्वानुमान)'
              : 'Indicative CPCB Breakpoint Estimate (Model)'}
          </div>

          <div className="w-full p-4 sm:p-5 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center gap-4">
            <div
              className="w-1.5 self-stretch rounded-full shrink-0"
              style={{ backgroundColor: categoryMeta ? categoryMeta.color : '#64748B' }}
            />
            <div className="flex flex-wrap items-center gap-3.5 min-w-0">
              <div className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums text-white leading-none">
                {displayAqi ?? 'Unavailable'}
              </div>
              <div className="flex flex-col items-start gap-1">
                <span
                  className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-lg text-white shadow-sm tracking-wide"
                  style={{ backgroundColor: categoryMeta ? categoryMeta.color : '#475569' }}
                >
                  {activeCategory && categoryMeta
                    ? lang === 'hi'
                      ? categoryMeta.labelHi
                      : categoryMeta.label
                    : lang === 'hi'
                    ? 'अनुपलब्ध'
                    : 'Unavailable'}
                </span>
                <span className="text-[11px] text-slate-300 font-medium">
                  {isUnavailable
                    ? 'Verified environmental metrics unavailable'
                    : isOfficial
                    ? 'Statutory CPCB Scale (0 – 500)'
                    : data.dataType === 'ground-station-observation'
                    ? 'Non-Regulatory CPCB PM Estimate (US-EPA Source)'
                    : 'Non-Regulatory Model Forecast Proxy'}
                </span>
              </div>
            </div>
          </div>

          {/* Prominent Pollutant */}
          {cpcb.prominentPollutant && (
            <div className="mt-3 text-xs bg-white/[0.06] border border-white/10 rounded-xl px-3.5 py-2 w-full flex flex-wrap items-center justify-between gap-1">
              <div>
                <span className="text-slate-400">{t.aqi.prominentPollutant}: </span>
                <strong className="text-white">{cpcb.prominentPollutant.name}</strong>
              </div>
              <span className="text-[#38BDF8] font-bold text-[11px] tabular-nums">
                (Indicative Score: {cpcb.prominentPollutant.subIndex})
              </span>
            </div>
          )}

          {/* Compliance Status & Explanation */}
          <div className="mt-3 w-full text-[11px]">
            {isOfficial ? (
              <div className="text-emerald-200 flex items-start gap-2 font-medium bg-emerald-500/15 p-3 rounded-xl border border-emerald-400/25">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#10B981]" />
                <span className="leading-relaxed">{cpcb.criteriaExplanation}</span>
              </div>
            ) : (
              <div className="text-amber-100 flex items-start gap-2 font-medium bg-amber-500/15 p-3 rounded-xl border border-amber-400/30">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" />
                <span className="leading-relaxed">{cpcb.criteriaExplanation}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Health Guidance, Spatial Context & Provenance */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Health Impact Summary */}
          {categoryMeta ? (
            <div className="p-4 rounded-xl bg-white text-[#071B2B] shadow-sm border border-white/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#071B2B] flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4" style={{ color: categoryMeta.color }} />
                  Health Impact Summary
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: categoryMeta.color }}
                />
              </div>
              <p className="text-xs leading-relaxed text-slate-700 font-medium">
                {lang === 'hi' ? categoryMeta.healthStatementHi : categoryMeta.healthStatement}
              </p>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-amber-300/60 bg-amber-50 text-amber-950">
              <div className="text-xs font-bold text-amber-950 mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Precautionary Health Notice (Telemetry Unavailable)
              </div>
              <p className="text-xs leading-relaxed text-amber-900">
                Verified pollutant metrics could not be loaded for this location ({data.freshnessStatus}).
                Do NOT assume outdoor air is clean. Watch for visible haze, wear a fitted N95/FFP2
                mask near heavy traffic, and confirm readings on the official CPCB Sameer app.
              </p>
            </div>
          )}

          {/* Spatial Limitation & Model Specs */}
          <div className="p-3 rounded-xl bg-white/[0.06] border border-white/10 text-[11px] text-slate-200 space-y-1">
            <div className="flex items-start gap-2">
              <Compass className="w-3.5 h-3.5 text-[#38BDF8] mt-0.5 shrink-0" />
              <span>
                <strong className="text-white">Spatial Specification:</strong>{' '}
                {data.spatialResolution || '~45 km Grid'} •{' '}
                {data.dataType === 'ground-station-observation'
                  ? 'In-situ Point Sensor'
                  : 'Numerical Composition Forecast'}
              </span>
            </div>
            {data.modelUpdateCycle && (
              <div className="text-[11px] text-slate-300 ml-5">
                Update Cycle: {data.modelUpdateCycle}
              </div>
            )}
            {data.spatialLimitation && (
              <div className="text-[11px] text-slate-300/90 ml-5 leading-relaxed">
                {data.spatialLimitation}
              </div>
            )}
          </div>

          {/* Provider Reported Native AQI (if available) */}
          {data.providerReportedAqi && (
            <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-[11px] text-sky-100">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">{data.providerReportedAqi.scaleName}:</span>
                <span className="font-black text-sm text-[#38BDF8] tabular-nums">
                  {data.providerReportedAqi.value}
                </span>
              </div>
              <p className="text-[10px] text-sky-200/90 mt-1">{data.providerReportedAqi.note}</p>
            </div>
          )}

          {/* Weather Context Strip */}
          {data.weather && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200 bg-white/[0.05] px-3.5 py-2.5 rounded-xl border border-white/10">
              {data.weather.temperatureC !== undefined && (
                <div className="flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-[#14D4BD]" />
                  <span className="font-semibold tabular-nums">{data.weather.temperatureC}°C</span>
                </div>
              )}
              {data.weather.relativeHumidityPct !== undefined && (
                <div className="flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span className="font-semibold tabular-nums">
                    {data.weather.relativeHumidityPct}% Humidity
                  </span>
                </div>
              )}
              {data.weather.windSpeedKmph !== undefined && (
                <div className="flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-[#10B981]" />
                  <span className="font-semibold tabular-nums">
                    {data.weather.windSpeedKmph} km/h Wind
                  </span>
                </div>
              )}
              {data.weather.weatherCodeDescription && (
                <span className="text-slate-300">• {data.weather.weatherCodeDescription}</span>
              )}
            </div>
          )}

          {/* Timestamps & Provider Attribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 pt-3 border-t border-white/10">
            <div className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#14D4BD] mt-0.5 shrink-0" />
              <div>
                <div>
                  {t.aqi.observedAt}:{' '}
                  <strong className="text-white tabular-nums">
                    {formatIST(data.observationTime)}
                  </strong>
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {t.aqi.retrievedAt}: {formatIST(data.retrievalTime)}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Database className="w-3.5 h-3.5 text-[#38BDF8] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div>
                  Attribution:{' '}
                  <strong className="text-white">{data.attributionText || data.provider}</strong>
                </div>
                {data.providerWebsite && (
                  <a
                    href={data.providerWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#38BDF8] hover:text-[#14D4BD] hover:underline inline-flex items-center gap-1 mt-0.5"
                  >
                    Documentation <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
