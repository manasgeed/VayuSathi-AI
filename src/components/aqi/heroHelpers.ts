// ============================================================
// src/components/aqi/heroHelpers.ts
// Date formatting, freshness classes, and AQI hero state selectors
// ============================================================

import { AirQualityData, CpcbCategory } from '@/lib/aqi/types';
import { CPCB_CATEGORIES } from '@/lib/aqi/constants';
import { Language, Translations } from '@/lib/i18n';

/**
 * Formats ISO timestamps in Indian Standard Time for AQI hero provenance display.
 */
export function formatHeroTimestampIST(isoString: string): string {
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
}

/**
 * Resolves Tailwind badge classes for environmental data freshness status.
 */
export function getFreshnessBadgeClass(status: AirQualityData['freshnessStatus']): string {
  if (status === 'fresh') return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35';
  if (status === 'delayed') return 'bg-amber-500/15 text-amber-200 border-amber-400/35';
  return 'bg-rose-500/20 text-rose-200 border-rose-400/40';
}

const FRESHNESS_LABELS: Record<
  Exclude<AirQualityData['freshnessStatus'], 'fresh' | 'delayed' | 'stale'>,
  { en: string; hi: string }
> = {
  'insufficient-measurements': { en: 'Insufficient Measurements', hi: 'अपर्याप्त मापन डेटा' },
  'location-unavailable': { en: 'Location Unavailable', hi: 'निर्देशांक अनुपलब्ध' },
  'provider-unavailable': { en: 'Provider Unavailable', hi: 'डेटा प्रदाता अनुपलब्ध' },
};

/**
 * Resolves localized freshness status text for UI badges.
 */
export function getFreshnessBadgeLabel(
  status: AirQualityData['freshnessStatus'],
  lang: Language,
  t: Translations
): string {
  if (status === 'fresh') return t.aqi.freshnessFresh;
  if (status === 'delayed') return t.aqi.freshnessDelayed;
  if (status === 'stale') return t.aqi.freshnessStale;
  return lang === 'hi' ? FRESHNESS_LABELS[status].hi : FRESHNESS_LABELS[status].en;
}

/**
 * Classifies ground station observation vs gridded model forecast vs unavailable state.
 */
export function getHeroDataTypeBadge(data: AirQualityData, lang: Language) {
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
}

/**
 * Derives display labels and category metadata for AqiHeroCard with minimal branch complexity.
 */
export function resolveHeroViewState(data: AirQualityData, lang: Language) {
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
  const activeCategory: CpcbCategory | null = isUnavailable
    ? null
    : isOfficial
    ? cpcb.officialCategory
    : (cpcb.indicativeCategory ?? cpcb.provisionalCategory);
  const categoryMeta = activeCategory ? CPCB_CATEGORIES[activeCategory] : null;

  const isGround = data.dataType === 'ground-station-observation';
  const indexHeading = isOfficial
    ? lang === 'hi' ? 'आधिकारिक CPCB NAQI (नियामक)' : 'Official CPCB NAQI (Regulatory)'
    : isGround
    ? lang === 'hi' ? 'सांकेतिक CPCB ब्रेकपॉइंट PM अनुमान (ग्राउंड स्टेशन)' : 'Indicative CPCB-breakpoint PM Estimate'
    : lang === 'hi' ? 'सांकेतिक CPCB अनुमान (मॉडल पूर्वानुमान)' : 'Indicative CPCB Breakpoint Estimate (Model)';

  const scaleCaption = isUnavailable
    ? 'Verified environmental metrics unavailable'
    : isOfficial
    ? 'Statutory CPCB Scale (0 – 500)'
    : isGround
    ? 'Non-Regulatory CPCB PM Estimate (US-EPA Source)'
    : 'Non-Regulatory Model Forecast Proxy';

  return {
    cpcb,
    isOfficial,
    isUnavailable,
    displayAqi,
    activeCategory,
    categoryMeta,
    indexHeading,
    scaleCaption,
    dtBadge: getHeroDataTypeBadge(data, lang),
  };
}
