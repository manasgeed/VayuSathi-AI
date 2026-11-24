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
  const displayAqi = isOfficial ? cpcb.officialAqi : (cpcb.indicativeIndex ?? cpcb.provisionalAqi);
  const activeCategory = isOfficial ? cpcb.officialCategory : (cpcb.indicativeCategory ?? cpcb.provisionalCategory);
  const categoryMeta = activeCategory ? CPCB_CATEGORIES[activeCategory] : CPCB_CATEGORIES.Moderate;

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
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'delayed':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'stale':
        return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  const getDataTypeBadge = () => {
    if (data.dataType === 'ground-station-observation') {
      return {
        label: 'In-Situ Ground Station (CPCB / CAAQMS Network)',
        badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-300',
      };
    }
    return {
      label: 'Model Atmospheric Composition Forecast (Copernicus CAMS Global ~45 km)',
      badgeClass: 'bg-blue-50 text-blue-900 border-blue-300',
    };
  };

  const dtBadge = getDataTypeBadge();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      {/* Top Header: Location, Data Type, Freshness & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">{data.locationName}</h1>

            {/* Data Type Origin Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${dtBadge.badgeClass}`}
            >
              <Layers className="w-3 h-3 shrink-0" />
              {dtBadge.label}
            </span>

            {/* Freshness Badge */}
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${getFreshnessColor(
                data.freshnessStatus
              )}`}
              title={data.freshnessNote}
            >
              {data.freshnessStatus === 'fresh' && <CheckCircle2 className="w-3 h-3" />}
              {data.freshnessStatus === 'delayed' && <AlertTriangle className="w-3 h-3" />}
              {data.freshnessStatus === 'stale' && <AlertCircle className="w-3 h-3" />}
              {data.freshnessStatus === 'fresh'
                ? t.aqi.freshnessFresh
                : data.freshnessStatus === 'delayed'
                ? t.aqi.freshnessDelayed
                : t.aqi.freshnessStale}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Target Identifier: <strong className="text-slate-700">{data.stationName}</strong></span>
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          title="Fetch latest observation from external provider"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Live Feed</span>
        </button>
      </div>

      {/* Main AQI Badge & Metrics */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Column: Big AQI Number & Category */}
        <div className="lg:col-span-5 flex flex-col items-center sm:items-start">
          <div className="text-xs uppercase font-bold text-slate-500 tracking-wider mb-1">
            {isOfficial ? 'Official CPCB NAQI (Regulatory)' : 'Indicative CPCB Breakpoint Estimate'}
          </div>

          <div className="flex items-baseline gap-3">
            <div
              className="text-6xl font-black tracking-tight"
              style={{ color: categoryMeta.color }}
            >
              {displayAqi ?? 'N/A'}
            </div>
            <div className="flex flex-col">
              <span
                className="text-sm font-extrabold uppercase px-2.5 py-1 rounded-md text-white shadow-xs"
                style={{ backgroundColor: categoryMeta.color }}
              >
                {activeCategory ? (lang === 'hi' ? categoryMeta.labelHi : categoryMeta.label) : 'N/A'}
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                {isOfficial ? 'Statutory CPCB Scale (0 – 500)' : 'Non-Regulatory Model Forecast Proxy'}
              </span>
            </div>
          </div>

          {/* Prominent Pollutant */}
          {cpcb.prominentPollutant && (
            <div className="mt-3 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 w-full">
              <span className="text-slate-500">{t.aqi.prominentPollutant}: </span>
              <strong className="text-slate-800">{cpcb.prominentPollutant.name}</strong>
              <span className="text-slate-500 text-[11px] ml-1">
                (Sub-index: {cpcb.prominentPollutant.subIndex})
              </span>
            </div>
          )}

          {/* Compliance Status & Explanation */}
          <div className="mt-2 text-[11px]">
            {isOfficial ? (
              <span className="text-emerald-700 flex items-start gap-1 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{cpcb.criteriaExplanation}</span>
              </span>
            ) : (
              <span className="text-amber-800 flex items-start gap-1 font-medium bg-amber-50 p-2 rounded-lg border border-amber-200">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                <span>{cpcb.criteriaExplanation}</span>
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Health Guidance & Provenance */}
        <div className="lg:col-span-7 space-y-4">
          {/* Health Impact Statement */}
          <div
            className={`p-4 rounded-xl border ${categoryMeta.borderColor} ${categoryMeta.bgColor}`}
          >
            <div className="text-xs font-bold text-slate-900 mb-1">Health Impact Summary</div>
            <p className="text-xs leading-relaxed text-slate-800">
              {lang === 'hi' ? categoryMeta.healthStatementHi : categoryMeta.healthStatement}
            </p>
          </div>

          {/* Spatial Limitation & Model Specs */}
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <div className="flex items-start gap-1.5">
              <Layers className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
              <span>
                <strong>Spatial Specification:</strong> {data.spatialResolution || '~45 km Grid'} • {data.dataType === 'ground-station-observation' ? 'In-situ Point Sensor' : 'Numerical Composition Forecast'}
              </span>
            </div>
            {data.modelUpdateCycle && (
              <div className="text-[10px] text-slate-500 ml-5">
                Update Cycle: {data.modelUpdateCycle}
              </div>
            )}
            {data.spatialLimitation && (
              <div className="text-[11px] text-slate-500 ml-5">
                {data.spatialLimitation}
              </div>
            )}
          </div>

          {/* Provider Reported Native AQI (if available) */}
          {data.providerReportedAqi && (
            <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900">
              <span className="font-semibold">{data.providerReportedAqi.scaleName}:</span> {data.providerReportedAqi.value}
              <p className="text-[10px] text-indigo-700 mt-0.5">{data.providerReportedAqi.note}</p>
            </div>
          )}

          {/* Weather Parameters (if available) */}
          {data.weather && (
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
              {data.weather.temperatureC !== undefined && (
                <div className="flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-slate-400" />
                  <span>{data.weather.temperatureC}°C</span>
                </div>
              )}
              {data.weather.relativeHumidityPct !== undefined && (
                <div className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-slate-400" />
                  <span>{data.weather.relativeHumidityPct}% Humidity</span>
                </div>
              )}
              {data.weather.windSpeedKmph !== undefined && (
                <div className="flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-slate-400" />
                  <span>{data.weather.windSpeedKmph} km/h Wind</span>
                </div>
              )}
              {data.weather.weatherCodeDescription && (
                <span className="text-slate-500">• {data.weather.weatherCodeDescription}</span>
              )}
            </div>
          )}

          {/* Timestamps & Provider Attribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 pt-2 border-t border-slate-100">
            <div className="flex items-start gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div>
                  {t.aqi.observedAt}:{' '}
                  <strong className="text-slate-700">{formatIST(data.observationTime)}</strong>
                </div>
                <div className="text-[11px] text-slate-400">
                  {t.aqi.retrievedAt}: {formatIST(data.retrievalTime)}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <Database className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <div>
                  Attribution: <strong className="text-slate-700">{data.attributionText || data.provider}</strong>
                </div>
                {data.providerWebsite && (
                  <a
                    href={data.providerWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-emerald-600 hover:underline flex items-center gap-0.5"
                  >
                    Documentation <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
