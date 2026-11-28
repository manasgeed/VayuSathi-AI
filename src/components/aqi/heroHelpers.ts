import { AirQualityData } from '@/lib/aqi/types';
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
}

/**
 * Resolves localized freshness status text for UI badges.
 */
export function getFreshnessBadgeLabel(
  status: AirQualityData['freshnessStatus'],
  lang: Language,
  t: Translations
): string {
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
