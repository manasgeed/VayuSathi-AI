// ============================================================
// src/lib/providers/waqiUtils.ts
// Haversine station proximity calculation, US-EPA IAQI inversion & agency attribution
// ============================================================

export const MAX_WAQI_STATION_DISTANCE_KM = 50;

/**
 * Computes great-circle distance (km) between two WGS-84 coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function invertIaqiRanges(
  iaqi: number,
  ranges: ReadonlyArray<readonly [number, number, number, number]>
): number | undefined {
  if (typeof iaqi !== 'number' || isNaN(iaqi) || iaqi < 0) return undefined;
  const clamped = Math.min(500, iaqi);
  for (const [iLow, iHigh, cLow, cHigh] of ranges) {
    if (clamped <= iHigh) {
      return Math.round((cLow + ((clamped - iLow) / (iHigh - iLow)) * (cHigh - cLow)) * 10) / 10;
    }
  }
  return undefined;
}

const US_EPA_PM25_RANGES: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 50, 0.0, 9.0],
  [51, 100, 9.1, 35.4],
  [101, 150, 35.5, 55.4],
  [151, 200, 55.5, 125.4],
  [201, 300, 125.5, 225.4],
  [301, 400, 225.5, 325.4],
  [401, 500, 325.5, 500.4],
];

const US_EPA_PM10_RANGES: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 50, 0, 54],
  [51, 100, 55, 154],
  [101, 150, 155, 254],
  [151, 200, 255, 354],
  [201, 300, 355, 424],
  [301, 400, 425, 504],
  [401, 500, 505, 604],
];

/**
 * Inverts WAQI US EPA-scale PM2.5 index (0-500) to approximate concentration (µg/m³).
 */
export function invertUsEpaPm25Iaqi(iaqi: number): number | undefined {
  return invertIaqiRanges(iaqi, US_EPA_PM25_RANGES);
}

/**
 * Inverts WAQI US EPA-scale PM10 index (0-500) to approximate concentration (µg/m³).
 */
export function invertUsEpaPm10Iaqi(iaqi: number): number | undefined {
  return invertIaqiRanges(iaqi, US_EPA_PM10_RANGES);
}

/**
 * Resolves originating agency names and attribution URL from WAQI attribution metadata.
 */
export function resolveWaqiAttribution(
  attributions: Array<{ url?: string; name?: string }>,
  defaultWebsite: string
): { originatingAgency: string; attributionText: string; primaryAgencyUrl: string } {
  const attributionNames = attributions.map((a) => (a.name || '').trim()).filter(Boolean);
  const nonWaqiNames = attributionNames.filter((n) => !/World Air Quality Index/i.test(n));

  const isCpcbOrigin = nonWaqiNames.some((n) => /CPCB|Central Pollution Control Board/i.test(n));
  const isSpcbOrigin = nonWaqiNames.some((n) =>
    /Pollution Control|DPCC|MPCB|UPPCB|KSPCB|TNPCB|WBPCB|RSPCB/i.test(n)
  );

  const originatingAgency =
    nonWaqiNames.length > 0
      ? nonWaqiNames.join(' & ')
      : isCpcbOrigin
      ? 'Central Pollution Control Board (CPCB)'
      : isSpcbOrigin
      ? 'State Pollution Control Board'
      : 'Local Environmental Monitoring Agency';

  return {
    originatingAgency,
    attributionText: `${originatingAgency} via World Air Quality Index Project (waqi.info)`,
    primaryAgencyUrl:
      attributions.find((a) => a.url && !/waqi\.info/i.test(a.url))?.url || defaultWebsite,
  };
}
