// ============================================================
// src/components/aqi/AqiHeroCard.tsx
// Primary dark-navy atmospheric AQI hero card & station attribution shell
// ============================================================

'use client';

import React, { memo } from 'react';
import { AirQualityData } from '@/lib/aqi/types';
import { Language, Translations } from '@/lib/i18n';
import { AlertCircle, AlertTriangle, CheckCircle2, Layers, MapPin, RefreshCw } from 'lucide-react';
import {
  getFreshnessBadgeClass,
  getFreshnessBadgeLabel,
  resolveHeroViewState,
} from './heroHelpers';
import { HeroTelemetryColumn } from './HeroTelemetryColumn';

interface AqiHeroCardProps {
  data: AirQualityData;
  isLoading: boolean;
  onRefresh: () => void;
  lang: Language;
  t: Translations;
}

function FreshnessIcon({ status }: { status: AirQualityData['freshnessStatus'] }) {
  if (status === 'fresh') return <CheckCircle2 className="w-3 h-3" aria-hidden="true" />;
  if (status === 'delayed') return <AlertTriangle className="w-3 h-3" aria-hidden="true" />;
  return <AlertCircle className="w-3 h-3" aria-hidden="true" />;
}

/**
 * Primary AQI Hero console displaying official vs indicative CPCB estimates and station attribution.
 */
export const AqiHeroCard: React.FC<AqiHeroCardProps> = memo(function AqiHeroCard({
  data,
  isLoading,
  onRefresh,
  lang,
  t,
}) {
  const hero = resolveHeroViewState(data, lang);
  const { cpcb, isOfficial, displayAqi, activeCategory, categoryMeta, indexHeading, scaleCaption, dtBadge } =
    hero;
  const categoryLabel =
    activeCategory && categoryMeta
      ? lang === 'hi'
        ? categoryMeta.labelHi
        : categoryMeta.label
      : lang === 'hi'
      ? 'अनुपलब्ध'
      : 'Unavailable';

  return (
    <section
      aria-label="Current Air Quality Overview"
      className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-[#071B2B] via-[#0A2234] to-[#0D2838] text-white p-5 sm:p-7 shadow-atmo-hero"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[#14D4BD]/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 w-72 h-72 rounded-full bg-[#38BDF8]/10 blur-3xl" />
      <svg aria-hidden="true" viewBox="0 0 800 220" fill="none" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-36 opacity-[0.11]">
        <path d="M0 165 C 160 120, 290 195, 450 140 C 600 88, 700 135, 800 95" stroke="#14D4BD" strokeWidth="1.5" />
        <path d="M0 190 C 190 145, 340 215, 510 160 C 640 118, 730 155, 800 125" stroke="#38BDF8" strokeWidth="1.2" />
      </svg>

      <div className="relative flex flex-col sm:flex-row sm:items-start justify-between pb-5 border-b border-white/10 gap-3.5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{data.locationName}</h1>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${dtBadge.badgeClass}`}>
              <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
              {dtBadge.label}
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getFreshnessBadgeClass(data.freshnessStatus)}`} title={data.freshnessNote}>
              <FreshnessIcon status={data.freshnessStatus} />
              {getFreshnessBadgeLabel(data.freshnessStatus, lang, t)}
            </span>
          </div>
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#14D4BD] shrink-0" aria-hidden="true" />
            <span className="truncate">Target Identifier: <strong className="text-white font-semibold">{data.stationName}</strong></span>
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="self-start shrink-0 flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 hover:border-[#14D4BD]/50 rounded-xl transition-all disabled:opacity-60"
          title="Fetch latest observation from external provider"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#14D4BD] ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{lang === 'hi' ? 'लाइव डेटा रिफ्रेश करें' : 'Refresh Live Feed'}</span>
        </button>
      </div>

      <div className="relative mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col items-start">
          <div className="text-[11px] uppercase font-bold text-[#14D4BD] tracking-[0.1em] mb-2">{indexHeading}</div>
          <div className="w-full p-4 sm:p-5 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center gap-4">
            <div className="w-1.5 self-stretch rounded-full shrink-0" style={{ backgroundColor: categoryMeta?.color || '#64748B' }} />
            <div className="flex flex-wrap items-center gap-3.5 min-w-0">
              <div className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums text-white leading-none">{displayAqi ?? 'Unavailable'}</div>
              <div className="flex flex-col items-start gap-1">
                <span className="text-xs font-extrabold uppercase px-2.5 py-1 rounded-lg text-white shadow-sm tracking-wide" style={{ backgroundColor: categoryMeta?.color || '#475569' }}>
                  {categoryLabel}
                </span>
                <span className="text-[11px] text-slate-300 font-medium">{scaleCaption}</span>
              </div>
            </div>
          </div>

          {cpcb.prominentPollutant && (
            <div className="mt-3 text-xs bg-white/[0.06] border border-white/10 rounded-xl px-3.5 py-2 w-full flex flex-wrap items-center justify-between gap-1">
              <div><span className="text-slate-400">{t.aqi.prominentPollutant}: </span><strong className="text-white">{cpcb.prominentPollutant.name}</strong></div>
              <span className="text-[#38BDF8] font-bold text-[11px] tabular-nums">(Indicative Score: {cpcb.prominentPollutant.subIndex})</span>
            </div>
          )}

          <div className="mt-3 w-full text-[11px]">
            <div className={`${isOfficial ? 'text-emerald-200 bg-emerald-500/15 border-emerald-400/25' : 'text-amber-100 bg-amber-500/15 border-amber-400/30'} flex items-start gap-2 font-medium p-3 rounded-xl border`}>
              {isOfficial ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#10B981]" aria-hidden="true" /> : <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" aria-hidden="true" />}
              <span className="leading-relaxed">{cpcb.criteriaExplanation}</span>
            </div>
          </div>
        </div>

        <HeroTelemetryColumn data={data} categoryMeta={categoryMeta} lang={lang} t={t} />
      </div>
    </section>
  );
});
